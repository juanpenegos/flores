/**
 * repositorio-memoria.ts
 * ----------------------
 * Repositorio que guarda los ramos solo en memoria (en un Map). Al recargar
 * la página se pierde todo, así que NO se usa en la página real: sirve para
 * las pruebas, porque es rápido y no ensucia el navegador.
 */
import { Injectable } from '@angular/core';
import { Ramo } from '../modelos/ramo';
import { RepositorioRamos, ordenarPorCreacion } from '../puertos/repositorio-ramos';

/** Implementación de RepositorioRamos en memoria. */
@Injectable()
export class RepositorioMemoria extends RepositorioRamos {
  /** Ramos guardados, por id. */
  private readonly ramos = new Map<string, Ramo>();

  /** @inheritdoc */
  async leerTodos(): Promise<Ramo[]> {
    // Se devuelven copias para que quien lea no pueda cambiar lo guardado por accidente.
    return ordenarPorCreacion([...this.ramos.values()].map(copiar));
  }

  /** @inheritdoc */
  async guardar(ramo: Ramo): Promise<void> {
    this.ramos.set(ramo.id, copiar(ramo));
  }

  /** @inheritdoc */
  async borrar(id: string): Promise<void> {
    this.ramos.delete(id);
  }
}

/**
 * Copia profunda de un ramo (también copia sus flores).
 * @param ramo el ramo a copiar
 */
function copiar(ramo: Ramo): Ramo {
  return structuredClone(ramo);
}
