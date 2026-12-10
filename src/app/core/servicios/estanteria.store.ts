/**
 * estanteria.store.ts
 * -------------------
 * El "store" (almacén) de la estantería: guarda en memoria la lista de
 * ramos como una signal, para que todos los componentes que la muestran se
 * actualicen solos cuando cambia.
 *
 * Para leer y escribir de verdad usa los puertos LectorRamos y
 * EscritorRamos. No sabe si por debajo hay localStorage o IndexedDB
 * (principio de inversión de dependencias).
 */
import { Injectable, inject, signal } from '@angular/core';
import { Ramo } from '../modelos/ramo';
import { EscritorRamos, LectorRamos } from '../puertos/repositorio-ramos';

/** Estado compartido de la estantería. */
@Injectable({ providedIn: 'root' })
export class EstanteriaStore {
  /** De dónde se leen los ramos. */
  private readonly lector = inject(LectorRamos);
  /** Dónde se guardan y borran. */
  private readonly escritor = inject(EscritorRamos);

  /** Lista interna; solo este servicio la puede cambiar. */
  private readonly listaRamos = signal<Ramo[]>([]);
  /** Estado interno de carga. */
  private readonly estaCargando = signal(true);

  /** Todos los ramos, del más viejo al más nuevo (solo lectura). */
  readonly ramos = this.listaRamos.asReadonly();
  /** true hasta que termine la primera lectura. */
  readonly cargando = this.estaCargando.asReadonly();

  /** Lee los ramos guardados y actualiza la lista. */
  async cargar(): Promise<void> {
    this.listaRamos.set(await this.lector.leerTodos());
    this.estaCargando.set(false);
  }

  /**
   * Guarda un ramo (nuevo o editado) y actualiza la lista.
   * @param ramo el ramo a guardar
   */
  async guardar(ramo: Ramo): Promise<void> {
    await this.escritor.guardar(ramo);
    await this.cargar();
  }

  /**
   * Guarda varios ramos de una vez (al cargar un archivo) y actualiza la
   * lista una sola vez al final.
   * @param ramos los ramos a guardar
   */
  async guardarVarios(ramos: readonly Ramo[]): Promise<void> {
    for (const ramo of ramos) await this.escritor.guardar(ramo);
    await this.cargar();
  }

  /**
   * Borra un ramo y actualiza la lista.
   * @param id el id del ramo
   */
  async borrar(id: string): Promise<void> {
    await this.escritor.borrar(id);
    await this.cargar();
  }

  /** Id del ramo recién guardado en el taller, para que la sala lo reciba con animación. */
  private idRecienGuardado: string | null = null;

  /**
   * Anota que un ramo se acaba de guardar en el taller. La sala lo leerá al
   * volver para acercarse a su carrito y hacerlo "llegar" con una animación.
   * @param id el id del ramo guardado
   */
  anunciarLlegada(id: string): void {
    this.idRecienGuardado = id;
  }

  /**
   * Devuelve el id anunciado (si hay) y lo borra, para que la animación
   * ocurra una sola vez.
   */
  tomarLlegada(): string | null {
    const id = this.idRecienGuardado;
    this.idRecienGuardado = null;
    return id;
  }

  /**
   * Busca un ramo por su id en la lista actual.
   * @param id el id buscado
   * @returns el ramo, o undefined si no está
   */
  buscar(id: string): Ramo | undefined {
    return this.listaRamos().find((r) => r.id === id);
  }
}
