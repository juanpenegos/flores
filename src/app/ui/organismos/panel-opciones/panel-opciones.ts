/**
 * panel-opciones.ts
 * -----------------
 * Organismo: la columna de la derecha del taller, con la envoltura, la cinta
 * y la tarjeta (nombre del ramo, notita y quién lo hizo).
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LIMITES } from '../../../core/catalogos/limites';
import { ClaveEnvoltura } from '../../../core/modelos/envoltura';
import { AreaTexto } from '../../atomos/area-texto/area-texto';
import { CampoTexto } from '../../atomos/campo-texto/campo-texto';
import { SelectorCinta } from '../../moleculas/selector-cinta/selector-cinta';
import { SelectorEnvoltura } from '../../moleculas/selector-envoltura/selector-envoltura';

/** Qué texto de la tarjeta cambió y su valor nuevo. */
export interface CambioTexto {
  /** Cuál campo. */
  campo: 'nombre' | 'nota' | 'autor';
  /** El texto nuevo. */
  valor: string;
}

/** Panel de opciones del ramo. */
@Component({
  selector: 'app-panel-opciones',
  imports: [SelectorEnvoltura, SelectorCinta, CampoTexto, AreaTexto],
  templateUrl: './panel-opciones.html',
  styleUrl: './panel-opciones.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PanelOpciones {
  /** Envoltura elegida. */
  readonly envoltura = input.required<ClaveEnvoltura>();
  /** Cinta elegida. */
  readonly cinta = input.required<number>();
  /** Nombre del ramo. */
  readonly nombre = input('');
  /** Notita. */
  readonly nota = input('');
  /** Quién lo hizo. */
  readonly autor = input('');

  /** Avisa la envoltura elegida. */
  readonly elegirEnvoltura = output<ClaveEnvoltura>();
  /** Avisa la cinta elegida. */
  readonly elegirCinta = output<number>();
  /** Avisa que cambió un texto de la tarjeta. */
  readonly cambiarTexto = output<CambioTexto>();

  /** Topes de los textos. */
  protected readonly limites = LIMITES;
}
