/**
 * repositorio-indexed-db.ts
 * -------------------------
 * El almacenamiento principal de los ramos: IndexedDB, una pequeña base de
 * datos que trae cada navegador. Aguanta mucho más que localStorage (que se
 * llena con unos 5 MB). Se usa con la librería "idb", que cambia los eventos
 * enredados de IndexedDB por promesas (async/await).
 *
 * Además:
 *   - Cada vez que algo cambia, copia la lista completa en localStorage
 *     (RepositorioLocalStorage) como respaldo, con la clave del prototipo.
 *   - Si al abrir IndexedDB está vacío pero el respaldo tiene ramos (por
 *     ejemplo, los que se armaron en el prototipo), los importa solos.
 *   - Pide al navegador guardar los datos de forma "persistente", para que no
 *     los borre cuando le falte espacio.
 *   - Si el navegador no deja usar IndexedDB, sigue funcionando solo con localStorage.
 */
import { Injectable, inject } from '@angular/core';
import { IDBPDatabase, openDB } from 'idb';
import { Ramo } from '../modelos/ramo';
import { RepositorioRamos, ordenarPorCreacion } from '../puertos/repositorio-ramos';
import { ValidadorRamoService } from '../servicios/validador-ramo.service';
import { RepositorioLocalStorage, leerId } from './repositorio-local-storage';

/** Nombre de la base de datos en el navegador. */
export const NOMBRE_BASE_DATOS = 'lirios-y-flores';
/** Versión de la estructura; se sube si algún día cambia (y se migra en "upgrade"). */
const VERSION = 1;
/** "Tabla" donde van los ramos (en IndexedDB se llama almacén de objetos). */
const ALMACEN = 'ramos';

/** Implementación de RepositorioRamos con IndexedDB y respaldo en localStorage. */
@Injectable()
export class RepositorioIndexedDb extends RepositorioRamos {
  /** Para revisar lo que se lee (alguien pudo cambiarlo a mano desde las herramientas del navegador). */
  private readonly validador = inject(ValidadorRamoService);
  /** La copia de respaldo. */
  private readonly respaldo = inject(RepositorioLocalStorage);
  /** La conexión abierta (o null si IndexedDB no está disponible). Se abre una sola vez. */
  private conexion: Promise<IDBPDatabase | null> | null = null;

  /** @inheritdoc */
  async leerTodos(): Promise<Ramo[]> {
    const db = await this.abrir();
    if (!db) return this.respaldo.leerTodos();

    const guardados: unknown[] = await db.getAll(ALMACEN);
    if (guardados.length === 0) return this.importarRespaldo(db);

    const ramos = guardados.map((d) => this.validador.limpiar(leerId(d), d)).filter((r): r is Ramo => r !== null);
    return ordenarPorCreacion(ramos);
  }

  /** @inheritdoc */
  async guardar(ramo: Ramo): Promise<void> {
    const limpio = this.validador.limpiar(ramo.id, ramo);
    if (!limpio) throw new Error('El ramo no es válido y no se puede guardar.');
    const db = await this.abrir();
    if (!db) return this.respaldo.guardar(limpio);
    // put = guardar o reemplazar si ya existe uno con ese id.
    await db.put(ALMACEN, limpio);
    await this.actualizarRespaldo(db);
  }

  /** @inheritdoc */
  async borrar(id: string): Promise<void> {
    const db = await this.abrir();
    if (!db) return this.respaldo.borrar(id);
    await db.delete(ALMACEN, id);
    await this.actualizarRespaldo(db);
  }

  /**
   * Abre la base de datos la primera vez que se necesita y reutiliza la conexión.
   * Devuelve null si el navegador no la deja abrir.
   */
  private abrir(): Promise<IDBPDatabase | null> {
    this.conexion ??= openDB(NOMBRE_BASE_DATOS, VERSION, {
      // "upgrade" solo corre cuando la base es nueva o cambia de versión: aquí se crea la tabla.
      upgrade: (db) => {
        db.createObjectStore(ALMACEN, { keyPath: 'id' });
      },
    })
      .then((db) => {
        // Si otra pestaña (o una prueba) necesita borrar o actualizar la base,
        // se cierra esta conexión para no bloquearla; la próxima vez se reabre.
        db.addEventListener('versionchange', () => {
          db.close();
          this.conexion = null;
        });
        pedirPersistencia();
        return db;
      })
      .catch(() => null);
    return this.conexion;
  }

  /**
   * IndexedDB está vacío: si el respaldo de localStorage tiene ramos, los
   * copia a IndexedDB (todos en una sola transacción) y los devuelve.
   * @param db la base abierta
   */
  private async importarRespaldo(db: IDBPDatabase): Promise<Ramo[]> {
    const ramos = await this.respaldo.leerTodos();
    if (ramos.length > 0) {
      const tx = db.transaction(ALMACEN, 'readwrite');
      await Promise.all([...ramos.map((r) => tx.store.put(r)), tx.done]);
    }
    return ramos;
  }

  /**
   * Copia la lista completa al respaldo. Si localStorage está lleno no pasa
   * nada grave: IndexedDB ya guardó todo; solo la copia queda atrasada.
   * @param db la base abierta
   */
  private async actualizarRespaldo(db: IDBPDatabase): Promise<void> {
    try {
      await this.respaldo.reemplazarTodos(await db.getAll(ALMACEN));
    } catch {
      // Respaldo lleno: se ignora a propósito (ver arriba).
    }
  }
}

/**
 * Le pide al navegador no borrar estos datos aunque le falte espacio. El
 * navegador decide si acepta; si no existe la función, no pasa nada.
 */
function pedirPersistencia(): void {
  navigator.storage?.persist?.().catch(() => undefined);
}
