/**
 * carrito.ts
 * ----------
 * Organismo: un carrito de flores dentro de la escena SVG, con los ramos
 * parados en sus 17 puestos (5 arriba, 6 abajo, 2 en las cajas y 4 en el piso).
 *
 * Cada carrito muestra SU tanda de 17 ramos: el carrito 0 los ramos 0 a 16,
 * el carrito 1 los ramos 17 a 33, etc. El primer puesto libre muestra un
 * círculo azul con "+" para armar un ramo nuevo.
 *
 * Ojo: este componente se usa DENTRO de un <svg>, por eso su selector es
 * "g[appCarrito]" (se pone sobre un <g>, que es un grupo de SVG) y en su
 * plantilla los elementos llevan el prefijo "svg:".
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  ALTO_CARRITO,
  ANCHO_CARRITO,
  LugarRamo,
  Y_CARRITO,
  Y_PISO,
  lugarDelPuesto,
  xCarrito,
} from '../../../core/catalogos/escena';
import { PUESTOS_CARRITO, RAMOS_POR_CARRITO } from '../../../core/catalogos/puestos-carrito';
import { Ramo } from '../../../core/modelos/ramo';
import { recortar } from '../../../core/servicios/formato';
import { LienzoRamo } from '../lienzo-ramo/lienzo-ramo';

/** Lo que hay en un puesto, listo para dibujar. */
interface PuestoDibujado {
  /** Número del puesto (0 a 16). */
  numero: number;
  /** Dónde va y de qué tamaño. */
  lugar: LugarRamo;
  /** Borde izquierdo del ramo. */
  x: number;
  /** El ramo que está ahí, o null si es el puesto del "+". */
  ramo: Ramo | null;
  /** Nombre recortado para la etiqueta. */
  nombreCorto: string;
}

/**
 * Orden en que se dibujan los puestos: primero la repisa de arriba, luego la
 * de abajo, las cajas y el piso; y en cada fila de izquierda a derecha.
 * Así los ramos de adelante tapan a los de atrás.
 */
const ORDEN_DIBUJO = PUESTOS_CARRITO.map((_, k) => k).sort(
  (a, b) => PUESTOS_CARRITO[a].fila - PUESTOS_CARRITO[b].fila || PUESTOS_CARRITO[a].x - PUESTOS_CARRITO[b].x,
);

/** Un carrito de flores en la escena. */
@Component({
  selector: 'g[appCarrito]',
  imports: [LienzoRamo],
  templateUrl: './carrito.html',
  styleUrl: './carrito.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // data-carrito le dice a la escena a qué carrito se le hizo clic (para acercarse).
    '[attr.data-carrito]': 'indice()',
    class: 'carrito',
  },
})
export class Carrito {
  /** Número del carrito (0 = el primero, de izquierda a derecha). */
  readonly indice = input.required<number>();
  /** TODOS los ramos de la estantería; el carrito toma solo los suyos. */
  readonly ramos = input.required<readonly Ramo[]>();
  /** Id del ramo recién guardado: ese "llega" cayendo suavemente a su puesto. */
  readonly idNuevo = input<string | null>(null);

  /** Borde izquierdo del carrito en la escena. */
  protected readonly x = computed(() => xCarrito(this.indice()));

  /** Puestos con ramo, más el del "+" si cae en este carrito. */
  protected readonly puestos = computed<PuestoDibujado[]>(() => {
    const u = this.indice();
    const ramos = this.ramos();
    const resultado: PuestoDibujado[] = [];
    for (const k of ORDEN_DIBUJO) {
      // Posición del ramo en la lista completa.
      const posicion = u * RAMOS_POR_CARRITO + k;
      const ramo = ramos[posicion];
      // Solo se dibuja si hay ramo, o si es justo el siguiente puesto libre (el "+").
      if (!ramo && posicion !== ramos.length) continue;
      const lugar = lugarDelPuesto(u, k);
      resultado.push({
        numero: k,
        lugar,
        x: lugar.centroX - lugar.ancho / 2,
        ramo: ramo ?? null,
        nombreCorto: ramo ? recortar(ramo.nombre, 16) : '',
      });
    }
    return resultado;
  });

  /** Medidas fijas que usa la plantilla. */
  protected readonly ancho = ANCHO_CARRITO;
  protected readonly alto = ALTO_CARRITO;
  protected readonly y = Y_CARRITO;
  /** Altura de la sombra bajo las ruedas. */
  protected readonly ySombra = Y_PISO + 70;
}
