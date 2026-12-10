/**
 * compartir-ramos.ts
 * ------------------
 * Puerto para convertir un ramo en un texto que se pueda mandar (y de vuelta).
 * Hoy la implementación lo comprime para que quepa en un enlace
 * (CompartirEnlaceComprimido), pero la página solo conoce esta clase
 * abstracta: cambiar la forma de empacar no obliga a tocar nada más.
 */
import { Ramo } from '../modelos/ramo';

/** Empaca y desempaca ramos para compartirlos. */
export abstract class CompartirRamos {
  /**
   * Convierte un ramo en un texto corto y seguro para poner en un enlace.
   * @param ramo el ramo a compartir
   */
  abstract empacar(ramo: Ramo): string;

  /**
   * Hace lo contrario. Devuelve los datos SIN validar (unknown), o null si
   * el texto está dañado. Validar le toca a quien los recibe.
   * @param texto lo que venía en el enlace
   */
  abstract desempacar(texto: string): unknown;
}
