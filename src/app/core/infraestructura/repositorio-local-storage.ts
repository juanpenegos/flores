/**
 * repositorio-local-storage.ts
 * ----------------------------
 * Repositorio que guarda los ramos en el localStorage del navegador, con la
 * misma clave que el prototipo ('estanteria-ramos-v1'). Así, si Luisa ya
 * armó ramos en el prototipo, aparecen solos en la versión nueva.
 *
 * localStorage solo guarda texto, así que la lista se convierte a JSON al
 * guardar y se vuelve a validar al leer (alguien pudo haberla cambiado).
 *
 * Desde el paso 8 el almacenamiento principal es IndexedDB y este repositorio
 * hace de copia de respaldo (RepositorioIndexedDb lo usa por dentro). Si un
 * navegador no tiene IndexedDB, este sigue funcionando solo.
 */
import { Injectable, inject } from '@angular/core';
import { Ramo } from '../modelos/ramo';
import { RepositorioRamos, ordenarPorCreacion } from '../puertos/repositorio-ramos';
import { ValidadorRamoService } from '../servicios/validador-ramo.service';

/** Clave donde se guarda la lista en localStorage (la misma del prototipo). */
export const CLAVE_LOCAL_STORAGE = 'estanteria-ramos-v1';

/** Implementación de RepositorioRamos con localStorage. */
@Injectable()
export class RepositorioLocalStorage extends RepositorioRamos {
  /** Validador para limpiar lo que se lee. */
  private readonly validador = inject(ValidadorRamoService);

  /** @inheritdoc */
  async leerTodos(): Promise<Ramo[]> {
    try {
      const texto = localStorage.getItem(CLAVE_LOCAL_STORAGE);
      const datos: unknown = JSON.parse(texto ?? '[]');
      if (!Array.isArray(datos)) {
        return [];
      }
      // Cada ramo pasa por el validador; los que no sirvan (null) se descartan.
      const ramos = datos
        .map((d: unknown) => this.validador.limpiar(leerId(d), d))
        .filter((r): r is Ramo => r !== null);
      return ordenarPorCreacion(ramos);
    } catch {
      // Si el texto guardado está dañado o el navegador bloquea el
      // localStorage (modo privado), mejor mostrar el carrito vacío que romper la página.
      return [];
    }
  }

  /** @inheritdoc */
  async guardar(ramo: Ramo): Promise<void> {
    const limpio = this.validador.limpiar(ramo.id, ramo);
    if (!limpio) {
      throw new Error('El ramo no es válido y no se puede guardar.');
    }
    // Se quita el ramo viejo con ese id (si había) y se agrega el nuevo.
    const otros = (await this.leerTodos()).filter((r) => r.id !== ramo.id);
    this.escribir(ordenarPorCreacion([...otros, limpio]));
  }

  /** @inheritdoc */
  async borrar(id: string): Promise<void> {
    const quedan = (await this.leerTodos()).filter((r) => r.id !== id);
    this.escribir(quedan);
  }

  /**
   * Reemplaza toda la lista guardada de una vez (lo usa IndexedDB para
   * mantener al día la copia de respaldo).
   * @param ramos la lista completa
   */
  async reemplazarTodos(ramos: readonly Ramo[]): Promise<void> {
    this.escribir(ordenarPorCreacion(ramos));
  }

  /**
   * Escribe la lista completa en localStorage.
   * Si no cabe (localStorage aguanta unos 5 MB), lanza un error con un
   * mensaje entendible para mostrárselo a quien esté usando la página.
   * @param ramos la lista completa a guardar
   */
  private escribir(ramos: Ramo[]): void {
    try {
      localStorage.setItem(CLAVE_LOCAL_STORAGE, JSON.stringify(ramos));
    } catch {
      throw new Error('No se pudo guardar en este navegador.');
    }
  }
}

/**
 * Saca el id de un ramo guardado, sin confiar en que exista.
 * @param datos un elemento de la lista guardada
 */
export function leerId(datos: unknown): unknown {
  return typeof datos === 'object' && datos !== null ? (datos as { id?: unknown }).id : undefined;
}
