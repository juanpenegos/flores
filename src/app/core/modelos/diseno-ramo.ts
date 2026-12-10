/**
 * diseno-ramo.ts
 * --------------
 * Modelo del RESULTADO de acomodar un ramo: dónde va cada flor, cuánto se
 * inclina y qué tan grande se ve. Lo calcula DisenoRamoService.
 *
 * Las medidas están en el "lienzo" del ramo, que mide 400 de ancho por 560
 * de alto. El punto donde se juntan los tallos está en (200, 398).
 */

/** Posición calculada de una flor. */
export interface PosicionFlor {
  /** Posición horizontal de la cabeza de la flor. */
  x: number;
  /** Posición vertical de la cabeza de la flor. */
  y: number;
  /** Giro en grados (negativo = hacia la izquierda). */
  rotacion: number;
  /** Tamaño (1 = tamaño normal de la imagen). */
  escala: number;
}

/** Diseño completo de un ramo. */
export interface DisenoRamo {
  /** Mitad del ancho de la "nube" de flores. */
  radioX: number;
  /** Mitad del alto de la "nube" de flores. */
  radioY: number;
  /** Altura del centro de la nube de flores. */
  centroY: number;
  /** Tamaño base de las flores: con más flores, cada una es más pequeña. */
  escalaBase: number;
  /** Una posición por cada flor, en el mismo orden que ramo.flores. */
  posiciones: PosicionFlor[];
}
