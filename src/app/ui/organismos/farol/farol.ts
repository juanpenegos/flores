/**
 * farol.ts
 * --------
 * Organismo: el farol encendido que va detrás del capó de cada carrito,
 * con un halo de luz cálida que titila suavemente.
 *
 * Igual que el carrito, vive dentro del <svg> de la escena (selector "g[appFarol]").
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Y_PISO, xCarrito } from '../../../core/catalogos/escena';

/** Alto con que se dibuja el farol. */
const ALTO = 720; // un 10 % más pequeño que en el prototipo (800), a pedido de Alejo
/** Ancho, conservando la proporción de la imagen farol.webp (202 × 573). */
const ANCHO = (ALTO * 202) / 573;
/** Cuánto se agrandó la imagen original: sirve para ubicar el vidrio de la lámpara. */
const ESCALA = ALTO / 573;
/** Altura del pie del farol. */
const Y_PIE = Y_PISO + 30;

/** Farol con su luz. */
@Component({
  selector: 'g[appFarol]',
  templateUrl: './farol.html',
  styleUrl: './farol.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Farol {
  /** Número del carrito al que acompaña. */
  readonly indice = input.required<number>();

  /** Centro horizontal del pie del farol: 950 unidades después del inicio del carrito. */
  protected readonly centroX = computed(() => xCarrito(this.indice()) + 950);
  /** Borde izquierdo de la imagen. */
  protected readonly x = computed(() => this.centroX() - ANCHO / 2);
  /**
   * Centro del vidrio de la lámpara. En la imagen original está en el
   * píxel (101, 68); se multiplica por la escala para ubicarlo en la escena.
   */
  protected readonly luzX = computed(() => this.x() + 101 * ESCALA);

  protected readonly ancho = ANCHO;
  protected readonly alto = ALTO;
  protected readonly yPie = Y_PIE;
  protected readonly y = Y_PIE - ALTO;
  protected readonly luzY = Y_PIE - ALTO + 68 * ESCALA;
  /** Tamaño del brillo dentro del vidrio. */
  protected readonly vidrioRx = 30 * ESCALA;
  protected readonly vidrioRy = 36 * ESCALA;
}
