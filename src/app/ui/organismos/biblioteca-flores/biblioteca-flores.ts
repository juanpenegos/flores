/**
 * biblioteca-flores.ts
 * --------------------
 * Organismo invisible: un <svg> de tamaño 0 con las imágenes de TODAS las
 * flores (una por tipo y color) y el filtro de acuarela.
 *
 * ¿Para qué? Un ramo puede tener 100 flores y el carrito muchos ramos. En
 * vez de escribir 100 veces <image href="img/rosa-0.webp" …>, cada imagen
 * se define UNA vez aquí con un id (por ejemplo "f-rosa-0") y los ramos la
 * reutilizan con <use href="#f-rosa-0">. Es más liviano para el navegador.
 *
 * Se pone una sola vez en app.html. Todo sale del catálogo: si se agrega una
 * flor al catálogo, aparece aquí sola.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TIPOS_FLOR, rutaImagenFlor } from '../../../core/catalogos/tipos-flor';

/** Una imagen de flor lista para la biblioteca. */
interface ImagenBiblioteca {
  /** Id con que se reutiliza, por ejemplo "f-rosa-0". */
  id: string;
  /** Ruta del archivo. */
  ruta: string;
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

/**
 * Calcula el tamaño y posición de cada imagen de flor.
 * El punto (0, 0) de cada imagen es donde se "agarra" la flor al ponerla en el ramo:
 *   - Flores con tallo largo: 118 de alto, y el (0, 0) queda cerca de la base del tallo.
 *   - Cabezas de flor: 80 de ancho, y el (0, 0) queda en el centro.
 */
function crearImagenes(): ImagenBiblioteca[] {
  return TIPOS_FLOR.flatMap((tipo) =>
    tipo.colores.map((color, indice) => {
      const { ancho: anchoOriginal, alto: altoOriginal } = color.imagen;
      if (color.conTallo) {
        const alto = 118;
        const ancho = (alto * anchoOriginal) / altoOriginal;
        return { id: `f-${tipo.clave}-${indice}`, ruta: rutaImagenFlor(tipo.clave, indice), x: -ancho / 2, y: -alto + 22, ancho, alto };
      }
      const ancho = 80;
      const alto = (ancho * altoOriginal) / anchoOriginal;
      return { id: `f-${tipo.clave}-${indice}`, ruta: rutaImagenFlor(tipo.clave, indice), x: -ancho / 2, y: -alto / 2, ancho, alto };
    }),
  );
}

/** Biblioteca de imágenes de flores y del filtro de acuarela. */
@Component({
  selector: 'app-biblioteca-flores',
  templateUrl: './biblioteca-flores.html',
  styleUrl: './biblioteca-flores.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BibliotecaFlores {
  /** Todas las imágenes; se calculan una sola vez. */
  protected readonly imagenes = crearImagenes();
}
