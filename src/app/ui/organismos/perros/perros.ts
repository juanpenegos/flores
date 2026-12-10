/**
 * perros.ts
 * ---------
 * Organismo: el pug y el pastor alemán que pasean por el andén. Va dentro
 * del <svg> de la escena (por eso el selector es g[appPerros]) y se dibuja
 * encima de todo, como en el prototipo.
 *
 * En cada cuadro mueve a los perros con paseo-perros.ts y guarda en una
 * señal solo lo que hay que dibujar. Sigue moviéndose aunque el sistema
 * tenga "reducir movimiento" activado (así lo pide el proyecto).
 */
import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, input, signal } from '@angular/core';
import { iniciarBucleAnimacion } from '../../../core/servicios/bucle-animacion';
import { Perro, RAZAS, RazaPerro, avanzarPerro, crearPerro, saltoTrote } from '../../../core/servicios/paseo-perros';

/** Lo que necesita la plantilla para dibujar un perro. */
interface PerroDibujado {
  nombre: RazaPerro['nombre'];
  /** Sombra en el piso. */
  sombraX: number;
  sombraY: number;
  sombraRx: number;
  /** Posición, tamaño y hacia dónde mira. */
  grupo: string;
  /** Salto del trote (al cuerpo del pug, o al pastor entero). */
  salto: string;
  /** Qué dibujo de patas se ve. */
  cuadro: 0 | 1;
}

/** Perritos paseando. */
@Component({
  selector: 'g[appPerros]',
  templateUrl: './perros.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'perros',
    // No estorban los clics: se puede tocar un ramo aunque pase un perro por delante.
    'pointer-events': 'none',
  },
})
export class Perros {
  /** Cuántos carritos hay (el andén por donde caminan crece con ellos). */
  readonly carritos = input(1);

  /** Lo que se dibuja en este cuadro. */
  protected readonly dibujo = signal<PerroDibujado[]>([]);

  /** Cada perro con su estado. */
  private readonly perros: { raza: RazaPerro; estado: Perro }[] = RAZAS.map((raza) => ({ raza, estado: crearPerro() }));

  constructor() {
    this.dibujar();
    const destruir = inject(DestroyRef);
    // afterNextRender: solo en el navegador y después de pintar la primera vez.
    afterNextRender(() => destruir.onDestroy(iniciarBucleAnimacion((dt) => this.paso(dt))));
  }

  /**
   * Un cuadro: mueve a los perros y actualiza el dibujo.
   * @param dt segundos desde el cuadro anterior
   */
  private paso(dt: number): void {
    for (const { raza, estado } of this.perros) avanzarPerro(estado, raza, dt, this.carritos());
    this.dibujar();
  }

  /** Convierte el estado de los perros en lo que pinta la plantilla. */
  private dibujar(): void {
    this.dibujo.set(
      this.perros.map(({ raza, estado: p }) => {
        const ancho = raza.ancho * raza.escala;
        const alto = raza.alto * raza.escala;
        const salto = saltoTrote(p) * (raza.nombre === 'pastor' ? 0.6 : 1);
        return {
          nombre: raza.nombre,
          sombraX: Math.round(p.x * 10) / 10,
          sombraY: raza.yPie - 4,
          sombraRx: ancho * 0.36,
          // scale con x negativa = el dibujo se voltea para mirar a la izquierda.
          grupo: `translate(${(p.x - (p.direccion * ancho) / 2).toFixed(1)} ${(raza.yPie - alto).toFixed(1)}) scale(${(p.direccion * raza.escala).toFixed(3)} ${raza.escala})`,
          salto: `translate(0 ${salto.toFixed(1)})`,
          cuadro: p.cuadro,
        };
      }),
    );
  }
}
