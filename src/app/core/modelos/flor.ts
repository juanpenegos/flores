/**
 * flor.ts
 * -------
 * Modelo de UNA flor dentro de un ramo.
 *
 * Los nombres de los campos son cortos (t, c, u…) a propósito: así los guarda
 * el prototipo y así viajan en los enlaces de compartir. Nombres cortos =
 * enlaces más cortos. Cada campo está explicado abajo.
 */

/** Una flor puesta en un ramo. */
export interface Flor {
  /** Tipo de flor; es la clave del catálogo, por ejemplo 'rosa' o 'girasol'. */
  t: string;
  /** Índice del color dentro de los colores de ese tipo (0, 1, 2…). */
  c: number;
  /** Enlace opcional (canción, video, foto…). Solo se aceptan enlaces https://, máximo 800 caracteres. */
  u?: string;
  /** Texto corto de "qué es" el enlace, máximo 60 caracteres. */
  ti?: string;
  /** Posición horizontal puesta a mano (0 a 400). Si no está, la flor va en la espiral. */
  x?: number;
  /** Posición vertical puesta a mano (0 a 560). Si no está, la flor va en la espiral. */
  y?: number;
}
