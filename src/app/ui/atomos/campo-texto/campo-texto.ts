/**
 * campo-texto.ts
 * --------------
 * Átomo: una etiqueta con un campo de texto de una línea, con fondo de
 * papel de cuaderno. Avisa mientras se escribe (cambio) y cuando se termina
 * de escribir, al salir del campo o presionar Enter (confirmado).
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Campo de texto con su etiqueta. */
@Component({
  selector: 'app-campo-texto',
  templateUrl: './campo-texto.html',
  styleUrl: './campo-texto.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoTexto {
  /** Texto de la etiqueta que va encima del campo. */
  readonly etiqueta = input.required<string>();
  /** Valor que se muestra en el campo. */
  readonly valor = input('');
  /** Texto gris de ejemplo cuando el campo está vacío. */
  readonly ejemplo = input('');
  /** Máximo de caracteres (el navegador no deja escribir más). */
  readonly maximo = input<number | undefined>(undefined);
  /** Tipo de campo: 'text' normal o 'url' (en el celular muestra un teclado para enlaces). */
  readonly tipo = input<'text' | 'url'>('text');

  /** Avisa cada vez que cambia el texto (letra por letra). */
  readonly cambio = output<string>();
  /** Avisa cuando se termina de escribir (al salir del campo o con Enter). */
  readonly confirmado = output<string>();

  /**
   * Lee el texto del campo a partir del evento.
   * @param evento el evento del input
   */
  protected texto(evento: Event): string {
    return (evento.target as HTMLInputElement).value;
  }
}
