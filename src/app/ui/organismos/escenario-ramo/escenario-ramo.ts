/**
 * escenario-ramo.ts
 * -----------------
 * Organismo: el ramo grande del taller, "colgado" directo sobre la pared.
 * Aquí se tocan las flores para elegirlas y se arrastran para moverlas.
 *
 * Cómo funciona el arrastre (igual que el prototipo):
 *   1. Al presionar sobre una flor se recuerda cuál es y dónde empezó.
 *   2. Si el dedo se mueve más de 5 px, empieza el arrastre: la flor sigue al
 *      dedo (posición temporal), sin tocar todavía el ramo de verdad.
 *   3. Al soltar, se avisa la posición final (output mover) y la página la
 *      guarda en el ramo. Si no se movió, fue un simple toque: se elige la flor.
 */
import { ChangeDetectionStrategy, Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { DatosDibujoRamo, LienzoRamo, PosicionTemporal } from '../lienzo-ramo/lienzo-ramo';
import { CENTRO_TALLOS_Y } from '../../../core/servicios/diseno-ramo.service';

/** Cuántos píxeles hay que mover el dedo para que cuente como arrastre. */
const UMBRAL_ARRASTRE = 5;

/** Datos del arrastre en curso. */
interface Arrastre {
  /** Qué flor. */
  indice: number;
  /** Dónde empezó, en píxeles de pantalla. */
  inicioX: number;
  inicioY: number;
  /** true cuando ya pasó el umbral. */
  seMovio: boolean;
}

/** Ramo editable del taller. */
@Component({
  selector: 'app-escenario-ramo',
  imports: [LienzoRamo],
  templateUrl: './escenario-ramo.html',
  styleUrl: './escenario-ramo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EscenarioRamo {
  /** El ramo que se está armando. */
  readonly ramo = input.required<DatosDibujoRamo>();
  /** Índice de la flor elegida (-1 = ninguna). */
  readonly seleccionada = input(-1);

  /** Avisa que se eligió una flor (-1 = se tocó fuera de las flores). */
  readonly seleccionar = output<number>();
  /** Avisa que una flor se soltó en otra posición. */
  readonly mover = output<PosicionTemporal>();

  /** El <svg>, para convertir coordenadas de pantalla a coordenadas del lienzo. */
  private readonly lienzo = viewChild.required<ElementRef<SVGSVGElement>>('lienzo');

  /** Posición provisional de la flor que se arrastra (se pasa al dibujo). */
  protected readonly temporal = signal<PosicionTemporal | null>(null);
  /** Arrastre en curso, o null. */
  private arrastre: Arrastre | null = null;

  /**
   * Presionar: si es sobre una flor, prepara el arrastre; si no, quita la selección.
   * @param evento el evento del puntero
   */
  protected alPresionar(evento: PointerEvent): void {
    const flor = evento.target instanceof Element ? evento.target.closest('[data-indice]') : null;
    if (!flor) {
      if (this.seleccionada() >= 0) this.seleccionar.emit(-1);
      return;
    }
    this.arrastre = { indice: Number(flor.getAttribute('data-indice')), inicioX: evento.clientX, inicioY: evento.clientY, seMovio: false };
    // Capturar el puntero: seguir recibiendo sus movimientos aunque salga del dibujo.
    this.lienzo().nativeElement.setPointerCapture(evento.pointerId);
  }

  /**
   * Mover: si ya pasó el umbral, la flor sigue al dedo.
   * @param evento el evento del puntero
   */
  protected alMover(evento: PointerEvent): void {
    const a = this.arrastre;
    if (!a) return;
    if (!a.seMovio && Math.hypot(evento.clientX - a.inicioX, evento.clientY - a.inicioY) < UMBRAL_ARRASTRE) return;
    a.seMovio = true;
    const p = this.aLienzo(evento.clientX, evento.clientY);
    // La flor no puede salirse del lienzo ni bajar hasta la envoltura.
    this.temporal.set({
      indice: a.indice,
      x: Math.max(10, Math.min(390, p.x)),
      y: Math.max(10, Math.min(CENTRO_TALLOS_Y - 20, p.y)),
    });
  }

  /** Soltar: guarda la posición (si hubo arrastre) y elige la flor. */
  protected alSoltar(): void {
    const a = this.arrastre;
    if (!a) return;
    this.arrastre = null;
    const final = this.temporal();
    this.temporal.set(null);
    if (a.seMovio && final) {
      this.mover.emit(final);
    } else {
      this.seleccionar.emit(a.indice);
    }
  }

  /**
   * Convierte un punto de la pantalla a coordenadas del lienzo de 400 × 560.
   * @param x píxeles desde la izquierda de la ventana
   * @param y píxeles desde arriba
   */
  private aLienzo(x: number, y: number): DOMPoint {
    const matriz = this.lienzo().nativeElement.getScreenCTM();
    return matriz ? new DOMPoint(x, y).matrixTransform(matriz.inverse()) : new DOMPoint(x, y);
  }
}
