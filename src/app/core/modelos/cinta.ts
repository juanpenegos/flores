/**
 * cinta.ts
 * --------
 * Modelo de una cinta (el lazo con moño que amarra el ramo).
 */

/** Una cinta del catálogo. El ramo guarda el índice de la cinta, no el objeto. */
export interface Cinta {
  /** Nombre que se muestra, por ejemplo 'Dorada'. */
  nombre: string;
  /** Color de la cinta en hexadecimal. */
  color: string;
}
