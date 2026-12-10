/**
 * tarjeta-flor.ts
 * ---------------
 * Molécula: la tarjeta de un tipo de flor en la paleta del taller. Muestra
 * la flor en el color elegido, su nombre y los puntos para cambiar de color.
 * Tocar la flor la agrega al ramo.
 */
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TipoFlor } from '../../../core/modelos/tipo-flor';
import { BotonColor } from '../../atomos/boton-color/boton-color';
import { ImagenFlor } from '../../atomos/imagen-flor/imagen-flor';

/** Tarjeta de un tipo de flor. */
@Component({
  selector: 'app-tarjeta-flor',
  imports: [ImagenFlor, BotonColor],
  templateUrl: './tarjeta-flor.html',
  styleUrl: './tarjeta-flor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetaFlor {
  /** El tipo de flor que muestra. */
  readonly tipo = input.required<TipoFlor>();
  /** Índice del color elegido. */
  readonly colorElegido = input(0);

  /** Avisa que se quiere agregar esta flor al ramo. */
  readonly agregar = output<void>();
  /** Avisa que se eligió otro color (su índice). */
  readonly elegirColor = output<number>();

  /** El color elegido (con sus datos). */
  protected readonly color = computed(() => this.tipo().colores[this.colorElegido()] ?? this.tipo().colores[0]);
}
