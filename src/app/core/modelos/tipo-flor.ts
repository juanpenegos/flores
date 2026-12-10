/**
 * tipo-flor.ts
 * ------------
 * Modelo de un TIPO de flor del catálogo (rosa, girasol, lavanda…) con
 * sus colores. No confundir con Flor, que es una flor puesta en un ramo.
 */
import { TamanoImagen } from './envoltura';

/** Un color disponible para un tipo de flor. Cada color tiene su propia imagen. */
export interface ColorFlor {
  /** Nombre del color que se muestra, por ejemplo 'Rosa palo'. */
  nombre: string;
  /** Color en hexadecimal, para el puntico de muestra. */
  hex: string;
  /** Tamaño original de la imagen <tipo>-<indice>.webp. */
  imagen: TamanoImagen;
  /**
   * true si la imagen trae tallo largo (tulipán, lirio…). Esas se dibujan
   * más altas y "paradas"; las demás son solo la cabeza de la flor.
   */
  conTallo: boolean;
}

/** Un tipo de flor del catálogo. */
export interface TipoFlor {
  /** Clave que se guarda en cada Flor (campo t), por ejemplo 'rosa'. */
  clave: string;
  /** Nombre que se muestra en el taller, por ejemplo 'Rosa'. */
  nombre: string;
  /**
   * true si es una flor alargada (espiga) como la lavanda. En el ramo se
   * inclinan más hacia afuera para que no se vean todas paradas.
   */
  espiga: boolean;
  /** Colores disponibles; el índice de cada uno es el campo c de la Flor. */
  colores: ColorFlor[];
}
