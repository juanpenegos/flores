/**
 * boton.ts
 * --------
 * Átomo: un botón con los estilos de la página. No sabe nada de ramos ni
 * flores; solo muestra lo que se le ponga adentro y avisa cuando lo presionan.
 *
 * Uso: <app-boton variante="cuaderno" (presionado)="algo()">Armar un ramo</app-boton>
 */
import { ChangeDetectionStrategy, Component, ElementRef, booleanAttribute, input, output, viewChild } from '@angular/core';

/**
 * Estilos posibles del botón:
 * - 'normal': borde del color del texto y fondo transparente.
 * - 'cuaderno': fondo de papel de cuaderno con letra azul.
 * - 'azul': fondo azul con letra blanca (la acción principal).
 * - 'peligro': letra roja (borrar, quitar).
 * - 'oscuro': fondo oscuro translúcido con letra blanca (el "Cerrar" del visor).
 */
export type VarianteBoton = 'normal' | 'cuaderno' | 'azul' | 'peligro' | 'oscuro';

/** Botón reutilizable. */
@Component({
  selector: 'app-boton',
  templateUrl: './boton.html',
  styleUrl: './boton.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Boton {
  /** Estilo del botón. */
  readonly variante = input<VarianteBoton>('normal');
  /** Si es true, el botón se ve apagado y no se puede presionar. */
  readonly deshabilitado = input(false);
  /** true para la versión más pequeña (la de la barra del taller). */
  readonly compacto = input(false, { transform: booleanAttribute });
  /** Texto para lectores de pantalla, cuando el contenido visible no basta. */
  readonly etiqueta = input<string | undefined>(undefined);

  /** Avisa que el botón fue presionado (con clic, Enter o espacio). */
  readonly presionado = output<void>();

  /** El <button> de verdad, para poder enfocarlo. */
  private readonly boton = viewChild.required<ElementRef<HTMLButtonElement>>('boton');

  /** Pone el foco del teclado en este botón (por ejemplo, al abrir un panel). */
  enfocar(): void {
    this.boton().nativeElement.focus();
  }
}
