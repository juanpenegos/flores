/**
 * paleta-flores.ts
 * ----------------
 * Organismo: la columna de la izquierda del taller, con una tarjeta por cada
 * tipo de flor del catálogo.
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TIPOS_FLOR } from '../../../core/catalogos/tipos-flor';
import { TarjetaFlor } from '../../moleculas/tarjeta-flor/tarjeta-flor';

/** Lo que avisa la paleta al elegir un color. */
export interface EleccionColor {
  /** Clave del tipo de flor. */
  tipo: string;
  /** Índice del color. */
  color: number;
}

/** Paleta de flores. */
@Component({
  selector: 'app-paleta-flores',
  imports: [TarjetaFlor],
  templateUrl: './paleta-flores.html',
  styleUrl: './paleta-flores.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaletaFlores {
  /** Color elegido para cada tipo, por ejemplo { rosa: 2 }. */
  readonly colores = input<Record<string, number>>({});

  /** Avisa que se quiere agregar un tipo de flor. */
  readonly agregar = output<string>();
  /** Avisa que se eligió el color de un tipo. */
  readonly elegirColor = output<EleccionColor>();

  /** Todos los tipos de flor. */
  protected readonly tipos = TIPOS_FLOR;
}
