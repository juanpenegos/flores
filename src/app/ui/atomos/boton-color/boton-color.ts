/**
 * boton-color.ts
 * --------------
 * Átomo: un círculo de color que se puede tocar (la "muestra" para elegir
 * el color de una flor). El elegido tiene un anillo azul.
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Muestra de color tocable. */
@Component({
  selector: 'app-boton-color',
  templateUrl: './boton-color.html',
  styleUrl: './boton-color.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BotonColor {
  /** El color. */
  readonly color = input.required<string>();
  /** Nombre del color para lectores de pantalla, por ejemplo "Rosa Roja". */
  readonly etiqueta = input.required<string>();
  /** true si es el color elegido. */
  readonly elegido = input(false);

  /** Avisa que se tocó. */
  readonly tocado = output<void>();
}
