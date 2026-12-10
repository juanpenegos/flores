/**
 * ramo.ts
 * -------
 * Modelo de un ramo completo: sus flores, envoltura, cinta y la tarjeta
 * (nombre, notita, autor y fechas). Es lo que se guarda y se comparte.
 */
import { ClaveEnvoltura } from './envoltura';
import { Flor } from './flor';

/** Un ramo guardado en el carrito. */
export interface Ramo {
  /** Identificador único del ramo. */
  id: string;
  /** Nombre del ramo, máximo 50 caracteres. */
  nombre: string;
  /** Notita escrita a mano, máximo 300 caracteres. */
  nota: string;
  /** Quién lo hizo, máximo 40 caracteres. */
  autor: string;
  /** Papel o jarrón del ramo. */
  envoltura: ClaveEnvoltura;
  /** Índice de la cinta en el catálogo de cintas (0 a 5). */
  cinta: number;
  /**
   * Número "semilla" para el azar. Con la misma semilla el ramo siempre se
   * acomoda igual, en cualquier computador. Nunca vale 0.
   */
  semilla: number;
  /** Fecha de creación en milisegundos (como Date.now()). */
  creado: number;
  /** Fecha de la última edición en milisegundos. */
  editado: number;
  /** Las flores del ramo, máximo 100. */
  flores: Flor[];
}
