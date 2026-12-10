/**
 * area-texto.ts
 * -------------
 * Átomo: una etiqueta con un área de texto de varias líneas, con letra a
 * mano (Caveat) y fondo de cuaderno. Se usa para la notita del ramo.
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Área de texto con su etiqueta. */
@Component({
  selector: 'app-area-texto',
  templateUrl: './area-texto.html',
  styleUrl: './area-texto.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AreaTexto {
  /** Texto de la etiqueta. */
  readonly etiqueta = input.required<string>();
  /** Valor que se muestra. */
  readonly valor = input('');
  /** Texto gris de ejemplo cuando está vacío. */
  readonly ejemplo = input('');
  /** Máximo de caracteres. */
  readonly maximo = input<number | undefined>(undefined);

  /** Avisa cada vez que cambia el texto. */
  readonly cambio = output<string>();

  /**
   * Lee el texto a partir del evento.
   * @param evento el evento del textarea
   */
  protected texto(evento: Event): string {
    return (evento.target as HTMLTextAreaElement).value;
  }
}
