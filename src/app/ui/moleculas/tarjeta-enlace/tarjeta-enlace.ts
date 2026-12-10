/**
 * tarjeta-enlace.ts
 * -----------------
 * Molécula: la tarjeta que aparece debajo del ramo cuando se elige una flor.
 * Muestra qué flor es, deja cambiarle el color, quitarla, y ponerle su
 * enlace y su "qué es".
 */
import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input, output } from '@angular/core';
import { LIMITES } from '../../../core/catalogos/limites';
import { MAPA_TIPOS_FLOR } from '../../../core/catalogos/tipos-flor';
import { Flor } from '../../../core/modelos/flor';
import { Boton } from '../../atomos/boton/boton';
import { BotonColor } from '../../atomos/boton-color/boton-color';
import { CampoTexto } from '../../atomos/campo-texto/campo-texto';

/** Tarjeta de la flor elegida. */
@Component({
  selector: 'app-tarjeta-enlace',
  imports: [Boton, BotonColor, CampoTexto],
  templateUrl: './tarjeta-enlace.html',
  styleUrl: './tarjeta-enlace.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TarjetaEnlace {
  /** La flor elegida. */
  readonly flor = input.required<Flor>();
  /** Mensaje de error del enlace (vacío si no hay). */
  readonly error = input('');

  /** Avisa el nuevo color elegido. */
  readonly cambiarColor = output<number>();
  /** Avisa que se quiere quitar la flor. */
  readonly quitar = output<void>();
  /** Avisa el enlace escrito, al terminar de escribirlo. */
  readonly ponerEnlace = output<string>();
  /** Avisa el "qué es" mientras se escribe. */
  readonly ponerQueEs = output<string>();

  constructor() {
    // Al aparecer (cada vez que se elige una flor), la tarjeta se desplaza
    // sola hasta quedar a la vista, por si quedó debajo del borde de la pantalla.
    const anfitrion = inject<ElementRef<HTMLElement>>(ElementRef);
    afterNextRender(() => anfitrion.nativeElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }

  /** Máximo del "qué es". */
  protected readonly maximoQueEs = LIMITES.queEs;

  /** El tipo de la flor (nombre y colores). */
  protected readonly tipo = computed(() => MAPA_TIPOS_FLOR.get(this.flor().t)!);
  /** Título: "Rosa · Roja". */
  protected readonly titulo = computed(() => `${this.tipo().nombre} · ${this.tipo().colores[this.flor().c]?.nombre ?? ''}`);
}
