/**
 * imagen-flor.ts
 * --------------
 * Átomo: un <svg> pequeño que muestra una imagen de la biblioteca de
 * flores (con <use>). No sabe de flores: solo recibe la referencia de la
 * imagen y si es alargada, para encuadrarla bien.
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Imagen de una flor de la biblioteca. */
@Component({
  selector: 'app-imagen-flor',
  templateUrl: './imagen-flor.html',
  styleUrl: './imagen-flor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImagenFlor {
  /** Referencia de la imagen, por ejemplo "#f-rosa-0". */
  readonly referencia = input.required<string>();
  /** true si la imagen es alta (con tallo); se encuadra distinto. */
  readonly alargada = input(false);

  /**
   * Qué parte del dibujo se ve. Las flores con tallo están dibujadas hacia
   * arriba desde el (0, 0); las cabezas están centradas en el (0, 0).
   */
  protected readonly encuadre = computed(() => (this.alargada() ? '-48 -98 96 122' : '-46 -46 92 92'));
}
