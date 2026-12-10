/**
 * repositorio-ramos.ts
 * --------------------
 * Los "puertos" para guardar y leer ramos. Un puerto es como una interface
 * de Java: dice QUÉ se puede hacer, pero no CÓMO. El cómo lo deciden las
 * clases de la carpeta infraestructura/ (IndexedDB, localStorage, memoria…).
 *
 * Se usan clases abstractas y no interfaces porque Angular necesita algo que
 * exista mientras la página corre para poder inyectarlo (las interfaces de
 * TypeScript desaparecen al compilar).
 *
 * Están separados en dos (principio de segregación de interfaces):
 *   - LectorRamos: solo leer. Lo usa quien solo muestra ramos.
 *   - EscritorRamos: solo guardar y borrar.
 *   - RepositorioRamos: las dos cosas juntas; es lo que implementa cada almacenamiento.
 */
import { Ramo } from '../modelos/ramo';

/** Puerto para leer los ramos guardados. */
export abstract class LectorRamos {
  /**
   * Lee todos los ramos guardados, ordenados del más viejo al más nuevo.
   * Es async (devuelve una Promise) porque algunos almacenamientos, como
   * IndexedDB, tardan un momento en responder.
   */
  abstract leerTodos(): Promise<Ramo[]>;
}

/** Puerto para guardar y borrar ramos. */
export abstract class EscritorRamos {
  /**
   * Guarda un ramo. Si ya hay uno con el mismo id, lo reemplaza.
   * @param ramo el ramo a guardar (ya validado)
   */
  abstract guardar(ramo: Ramo): Promise<void>;

  /**
   * Borra un ramo. Si no existe, no pasa nada.
   * @param id el id del ramo a borrar
   */
  abstract borrar(id: string): Promise<void>;
}

/**
 * Puerto completo: leer, guardar y borrar.
 * Cualquier implementación tiene que poder reemplazar a otra sin que el resto
 * de la aplicación lo note (principio de sustitución de Liskov). Las pruebas
 * en repositorios.spec.ts comprueban justo eso con todas las implementaciones.
 */
export abstract class RepositorioRamos implements LectorRamos, EscritorRamos {
  /** @inheritdoc */
  abstract leerTodos(): Promise<Ramo[]>;
  /** @inheritdoc */
  abstract guardar(ramo: Ramo): Promise<void>;
  /** @inheritdoc */
  abstract borrar(id: string): Promise<void>;
}

/**
 * Ordena ramos del más viejo al más nuevo (por fecha de creación), que es el
 * orden en que se ponen en el carrito. Devuelve una lista nueva.
 * @param ramos la lista a ordenar
 */
export function ordenarPorCreacion(ramos: readonly Ramo[]): Ramo[] {
  return [...ramos].sort((a, b) => a.creado - b.creado);
}
