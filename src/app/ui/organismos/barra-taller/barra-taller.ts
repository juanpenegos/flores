/**
 * barra-taller.ts
 * ---------------
 * Organismo: la barra de azulejos de arriba del taller, con el título, la
 * cuenta de flores y los botones Deshacer, Reacomodar, Vaciar, Cancelar y
 * "Guardar en la estantería".
 *
 * "Vaciar" y "Cancelar" (si hay flores) piden confirmación de una forma
 * suave: el primer toque cambia el texto a "¿Seguro? Toca otra vez" y, si no
 * se vuelve a tocar en 3 segundos, el botón vuelve a la normalidad.
 */
import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { LIMITES } from '../../../core/catalogos/limites';
import { Boton } from '../../atomos/boton/boton';

/** Cuánto espera una confirmación antes de olvidarse (milisegundos). */
const ESPERA_CONFIRMACION = 3000;

/** Barra superior del taller. */
@Component({
  selector: 'app-barra-taller',
  imports: [Boton],
  templateUrl: './barra-taller.html',
  styleUrl: './barra-taller.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarraTaller {
  /** Título: "Armar un ramo" o "Editar el ramo". */
  readonly titulo = input.required<string>();
  /** Cuántas flores tiene el ramo. */
  readonly cantidad = input(0);
  /** true si hay algo que deshacer. */
  readonly puedeDeshacer = input(false);
  /** true mientras se guarda (el botón dice "Guardando…"). */
  readonly guardando = input(false);

  /** Avisa que se tocó Deshacer. */
  readonly deshacer = output<void>();
  /** Avisa que se tocó Reacomodar. */
  readonly reacomodar = output<void>();
  /** Avisa que se confirmó Vaciar. */
  readonly vaciar = output<void>();
  /** Avisa que se confirmó Cancelar (salir sin guardar). */
  readonly cancelar = output<void>();
  /** Avisa que se tocó Guardar. */
  readonly guardar = output<void>();

  /** Máximo de flores, para la cuenta "n / 100 flores". */
  protected readonly maximo = LIMITES.flores;
  /** true mientras Vaciar espera el segundo toque. */
  protected readonly confirmandoVaciar = signal(false);
  /** true mientras Cancelar espera el segundo toque. */
  protected readonly confirmandoCancelar = signal(false);

  /** Temporizadores de las confirmaciones. */
  private temporizadorVaciar = 0;
  private temporizadorCancelar = 0;

  constructor() {
    // Si se sale del taller con un temporizador corriendo, se apaga.
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.temporizadorVaciar);
      clearTimeout(this.temporizadorCancelar);
    });
  }

  /** Vaciar: el primer toque pregunta, el segundo vacía. */
  protected alVaciar(): void {
    clearTimeout(this.temporizadorVaciar);
    if (!this.confirmandoVaciar()) {
      this.confirmandoVaciar.set(true);
      this.temporizadorVaciar = window.setTimeout(() => this.confirmandoVaciar.set(false), ESPERA_CONFIRMACION);
      return;
    }
    this.confirmandoVaciar.set(false);
    this.vaciar.emit();
  }

  /**
   * Cancelar (también lo usa la tecla Esc desde la página). Si el ramo está
   * vacío sale de una; si tiene flores, el primer toque pregunta "¿Salir sin guardar?".
   */
  pedirCancelar(): void {
    clearTimeout(this.temporizadorCancelar);
    if (this.cantidad() > 0 && !this.confirmandoCancelar()) {
      this.confirmandoCancelar.set(true);
      this.temporizadorCancelar = window.setTimeout(() => this.confirmandoCancelar.set(false), ESPERA_CONFIRMACION);
      return;
    }
    this.confirmandoCancelar.set(false);
    this.cancelar.emit();
  }
}
