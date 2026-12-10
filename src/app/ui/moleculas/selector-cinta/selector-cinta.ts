/**
 * selector-cinta.ts
 * -----------------
 * Molécula: los chips para elegir el color de la cinta del ramo.
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CINTAS } from '../../../core/catalogos/cintas';
import { Chip } from '../../atomos/chip/chip';

/** Selector de cinta. */
@Component({
  selector: 'app-selector-cinta',
  imports: [Chip],
  templateUrl: './selector-cinta.html',
  styleUrl: './selector-cinta.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectorCinta {
  /** Índice de la cinta elegida. */
  readonly elegida = input.required<number>();
  /** Avisa el índice de la cinta tocada. */
  readonly elegir = output<number>();

  /** Todas las cintas del catálogo. */
  protected readonly cintas = CINTAS;
}
