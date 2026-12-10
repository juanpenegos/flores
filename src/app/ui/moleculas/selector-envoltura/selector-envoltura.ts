/**
 * selector-envoltura.ts
 * ---------------------
 * Molécula: los chips para elegir la envoltura (papeles, jarrones o solo amarrado).
 * Las opciones salen del catálogo: si se agrega una envoltura, aparece sola.
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ENVOLTURAS } from '../../../core/catalogos/envolturas';
import { ClaveEnvoltura } from '../../../core/modelos/envoltura';
import { Chip } from '../../atomos/chip/chip';

/** Selector de envoltura. */
@Component({
  selector: 'app-selector-envoltura',
  imports: [Chip],
  templateUrl: './selector-envoltura.html',
  styleUrl: './selector-envoltura.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectorEnvoltura {
  /** La envoltura elegida ahora. */
  readonly elegida = input.required<ClaveEnvoltura>();
  /** Avisa qué envoltura se tocó. */
  readonly elegir = output<ClaveEnvoltura>();

  /** Todas las envolturas del catálogo. */
  protected readonly envolturas = ENVOLTURAS;
}
