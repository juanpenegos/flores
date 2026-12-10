/**
 * puesto-carrito.ts
 * -----------------
 * Modelo de un "puesto" del carrito: el lugar donde se para un ramo.
 */

/**
 * En qué parte del carrito está el puesto:
 * 0 = repisa de arriba, 1 = repisa de abajo, 2 = cajas a los lados, 3 = piso.
 */
export type FilaCarrito = 0 | 1 | 2 | 3;

/** Un puesto del carrito, en coordenadas de la escena SVG. */
export interface PuestoCarrito {
  /** Posición horizontal dentro del carrito. */
  x: number;
  /** Posición vertical (la base del ramo). */
  y: number;
  /** Tamaño del ramo en ese puesto (1 = normal). Los de adelante se ven más grandes. */
  escala: number;
  /** Parte del carrito en la que está. */
  fila: FilaCarrito;
}
