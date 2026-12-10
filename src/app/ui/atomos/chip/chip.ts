/**
 * chip.ts
 * -------
 * Átomo: un botón redondeado con un puntico de color y un texto, con fondo
 * de azulejo. Se usa para elegir envoltura y cinta. El elegido se pone azul.
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Botón de opción con color. */
@Component({
  selector: 'app-chip',
  templateUrl: './chip.html',
  styleUrl: './chip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Chip {
  /** Color del puntico. */
  readonly color = input.required<string>();
  /** true si es la opción elegida. */
  readonly elegido = input(false);

  /** Avisa que se tocó el chip. */
  readonly tocado = output<void>();
}
