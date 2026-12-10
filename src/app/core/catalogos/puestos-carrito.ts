/**
 * puestos-carrito.ts
 * ------------------
 * Los 17 lugares del carrito donde se paran los ramos (copiado de SLOTS del
 * prototipo). Las coordenadas son relativas al carrito dentro de la escena.
 * Cuando los 17 están llenos, aparece otro carrito a la derecha.
 */
import { PuestoCarrito } from '../modelos/puesto-carrito';

/** Puestos en el orden en que se van llenando. */
export const PUESTOS_CARRITO: readonly PuestoCarrito[] = [
  // Repisa de arriba (5 puestos)
  { x: 180, y: 306, escala: 0.95, fila: 0 },
  { x: 320, y: 306, escala: 0.95, fila: 0 },
  { x: 460, y: 306, escala: 0.95, fila: 0 },
  { x: 600, y: 306, escala: 0.95, fila: 0 },
  { x: 740, y: 306, escala: 0.95, fila: 0 },
  // Repisa de abajo (6 puestos)
  { x: 125, y: 366, escala: 1, fila: 1 },
  { x: 255, y: 366, escala: 1, fila: 1 },
  { x: 390, y: 366, escala: 1, fila: 1 },
  { x: 530, y: 366, escala: 1, fila: 1 },
  { x: 670, y: 366, escala: 1, fila: 1 },
  { x: 805, y: 366, escala: 1, fila: 1 },
  // Cajas a los lados (2 puestos)
  { x: 128, y: 634, escala: 1.05, fila: 2 },
  { x: 948, y: 634, escala: 1.05, fila: 2 },
  // En el piso (4 puestos)
  { x: 610, y: 752, escala: 1.12, fila: 3 },
  { x: 760, y: 752, escala: 1.12, fila: 3 },
  { x: 1490, y: 748, escala: 1.12, fila: 3 },
  { x: -80, y: 748, escala: 1.12, fila: 3 },
];

/** Cuántos ramos caben en un carrito (17). */
export const RAMOS_POR_CARRITO = PUESTOS_CARRITO.length;
