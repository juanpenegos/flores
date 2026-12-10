/**
 * punto-color.ts
 * --------------
 * Átomo: un circulito de color. Se usa en la lista de enlaces del visor
 * para mostrar de qué color es la flor.
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Circulito de un color. */
@Component({
  selector: 'app-punto-color',
  templateUrl: './punto-color.html',
  styleUrl: './punto-color.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // El color es un valor calculado, por eso va como estilo en línea.
    '[style.background]': 'color()',
    'aria-hidden': 'true',
  },
})
export class PuntoColor {
  /** Color del punto, por ejemplo '#b3203a'. */
  readonly color = input.required<string>();
}
