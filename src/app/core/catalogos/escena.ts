/**
 * escena.ts
 * ---------
 * Medidas fijas de la escena de la sala (la calle con el carrito), copiadas
 * del prototipo. Todas están en "unidades de la escena", no en píxeles de la
 * pantalla: la cámara (viewBox) decide cuánto de la escena se ve.
 *
 * Mapa de alturas (y crece hacia ABAJO, como en todo SVG):
 *   y < 866        → pared amarilla
 *   866 … 1091     → piso de azulejos
 *   1091 … 1391    → andén con su bordillo
 *   y > 1391       → empedrado de la calle
 */
import { PUESTOS_CARRITO, RAMOS_POR_CARRITO } from './puestos-carrito';

/** Altura donde termina la pared y empieza el piso (FL en el prototipo). */
export const Y_PISO = 866;
/** Altura donde empieza el andén (AC en el prototipo). */
export const Y_ANDEN = Y_PISO + 225;
/** Distancia entre un carrito y el siguiente (UW). */
export const SEPARACION_CARRITOS = 1450;
/** Dónde empieza el primer carrito (TX0). */
export const X_PRIMER_CARRITO = 120;
/** Ancho con que se dibuja el carrito (TW). */
export const ANCHO_CARRITO = 1100;
/**
 * Escala del carrito (TS). Las coordenadas de los puestos se midieron sobre
 * una imagen de 1476 px de ancho; esto las convierte al ancho dibujado.
 */
export const ESCALA_CARRITO = ANCHO_CARRITO / 1476;
/** Alto del carrito en la imagen original de 1476 px. */
const ALTO_CARRITO_ORIGINAL = 757;
/** Alto con que se dibuja el carrito. */
export const ALTO_CARRITO = ALTO_CARRITO_ORIGINAL * ESCALA_CARRITO;
/** Altura del borde de arriba de la imagen del carrito (para que las ruedas pisen el piso). */
export const Y_CARRITO = Y_PISO + 72 - 705 * ESCALA_CARRITO;

/**
 * Cuántos carritos hay que dibujar. Siempre hay uno más de los llenos, para
 * que el siguiente puesto libre (el "+") tenga dónde estar.
 * @param cantidadRamos cuántos ramos hay guardados
 */
export function cantidadCarritos(cantidadRamos: number): number {
  return Math.floor(cantidadRamos / RAMOS_POR_CARRITO) + 1;
}

/**
 * Ancho total de la escena según cuántos carritos haya.
 * @param carritos cuántos carritos se dibujan
 */
export function anchoEscena(carritos: number): number {
  return X_PRIMER_CARRITO + carritos * SEPARACION_CARRITOS + 380;
}

/**
 * Posición x del borde izquierdo de un carrito.
 * @param indice número del carrito (0 = el primero)
 */
export function xCarrito(indice: number): number {
  return X_PRIMER_CARRITO + indice * SEPARACION_CARRITOS;
}

/** Dónde y de qué tamaño se dibuja un ramo en un puesto (en unidades de la escena). */
export interface LugarRamo {
  /** Centro horizontal del ramo. */
  centroX: number;
  /** Base del ramo (donde se apoya). */
  base: number;
  /** Ancho del ramo. */
  ancho: number;
  /** Alto del ramo. */
  alto: number;
  /** Parte del carrito (0 arriba … 3 piso). */
  fila: number;
}

/**
 * Calcula dónde va un ramo según su carrito y su puesto (slotPos en el prototipo).
 * @param carrito número del carrito
 * @param puesto número del puesto dentro del carrito (0 a 16)
 */
export function lugarDelPuesto(carrito: number, puesto: number): LugarRamo {
  const p = PUESTOS_CARRITO[puesto];
  // El lienzo de un ramo mide 400 × 560; aquí se escala a 150 de alto (por la escala del puesto).
  const alto = 150 * p.escala;
  return {
    centroX: xCarrito(carrito) + p.x * ESCALA_CARRITO,
    base: Y_CARRITO + p.y * ESCALA_CARRITO,
    ancho: (alto * 400) / 560,
    alto,
    fila: p.fila,
  };
}
