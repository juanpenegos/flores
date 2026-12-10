/**
 * envoltura.ts
 * ------------
 * Modelo de una envoltura: el papel, jarrón o botella donde va el ramo.
 * Los datos concretos (kraft, seda, barro…) están en catalogos/envolturas.ts.
 */

/** Todas las claves de envoltura que existen. TypeScript avisa si escribimos una que no está. */
export type ClaveEnvoltura =
  | 'kraft'
  | 'seda'
  | 'periodico'
  | 'negro'
  | 'barro'
  | 'ceramica'
  | 'vidrio'
  | 'botella'
  | 'nada';

/**
 * Forma de la envoltura, que decide cómo se dibuja:
 * - 'cono': papel enrollado alrededor de los tallos, con cinta y moño encima.
 * - 'jarron': recipiente con los tallos metidos adentro.
 * - 'amarrado': sin envoltura, solo una cinta con moño.
 */
export type FormaEnvoltura = 'cono' | 'jarron' | 'amarrado';

/** Tamaño original (en píxeles) de una imagen, para mantener su proporción al dibujarla. */
export interface TamanoImagen {
  /** Ancho original de la imagen. */
  ancho: number;
  /** Alto original de la imagen. */
  alto: number;
}

/** Una envoltura del catálogo. */
export interface Envoltura {
  /** Clave que se guarda en el ramo, por ejemplo 'kraft'. */
  clave: ClaveEnvoltura;
  /** Nombre que se muestra en el taller, por ejemplo 'Papel kraft'. */
  nombre: string;
  /** Cómo se dibuja (cono, jarrón o solo amarrado). */
  forma: FormaEnvoltura;
  /** true si es transparente (el frasco de vidrio): los tallos se ven hasta el fondo. */
  esVidrio: boolean;
  /** Alto en que se dibuja el jarrón dentro del ramo (solo para jarrones). */
  altoJarron?: number;
  /** Color de muestra para el botón del taller. */
  color: string;
  /** Tamaño de la imagen w-<clave>.webp; no existe si la envoltura no tiene imagen. */
  imagen?: TamanoImagen;
}
