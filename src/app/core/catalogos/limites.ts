/**
 * limites.ts
 * ----------
 * Los topes de tamaño de un ramo. Están en un solo lugar para que el
 * validador, el taller y las pruebas usen los mismos números.
 */

/** Topes de cada campo del ramo y de la flor. */
export const LIMITES = {
  /** Máximo de flores en un ramo. */
  flores: 100,
  /** Máximo de caracteres del nombre del ramo. */
  nombre: 50,
  /** Máximo de caracteres de la notita. */
  nota: 300,
  /** Máximo de caracteres del autor. */
  autor: 40,
  /** Máximo de caracteres de un enlace. */
  enlace: 800,
  /** Máximo de caracteres del "qué es" de un enlace. */
  queEs: 60,
  /** Ancho del lienzo del ramo: x de una flor va de 0 a este valor. */
  anchoLienzo: 400,
  /** Alto del lienzo del ramo: y de una flor va de 0 a este valor. */
  altoLienzo: 560,
} as const;

/** Nombre que recibe un ramo al que no le pusieron nombre. */
export const NOMBRE_POR_DEFECTO = 'Ramo sin nombre';
