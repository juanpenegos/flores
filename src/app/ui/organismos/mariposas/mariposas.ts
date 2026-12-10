/**
 * mariposas.ts
 * ------------
 * Organismo: las 9 mariposas que revolotean alrededor de los ramos.
 *
 * Van en una capa HTML encima de la escena (no dentro del <svg>), igual que
 * en el prototipo: así siempre se ven del mismo tamaño en pantalla. En cada
 * cuadro se convierte su posición en la escena a píxeles de pantalla usando
 * la vista de la cámara, para que sigan a los ramos al acercarse o moverse.
 *
 * Las alas aletean con CSS y el vuelo con JavaScript; las dos cosas siguen
 * funcionando con "reducir movimiento" activado (así lo pide el proyecto).
 */
import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, input, signal } from '@angular/core';
import { anchoEscena } from '../../../core/catalogos/escena';
import { CamaraService } from '../../../core/servicios/camara.service';
import { iniciarBucleAnimacion } from '../../../core/servicios/bucle-animacion';
import { Mariposa, avanzarMariposa, crearMariposa } from '../../../core/servicios/vuelo-mariposas';

/** Cuántas mariposas hay. */
const CANTIDAD = 9;

/** Colores [ala de arriba, ala de abajo, brillo] (FLY_COLORS del prototipo). */
const COLORES: readonly [string, string, string][] = [
  ['#fff1a8', '#ffd36b', '#ffe680'],
  ['#bfe8ff', '#8fd0ff', '#9fe0ff'],
  ['#ffc9e6', '#ff9fd0', '#ffb3dd'],
  ['#d5f5b8', '#a8e88a', '#c4ff9a'],
  ['#e5d4ff', '#c4a8ff', '#d3bcff'],
];

/** Lo que no cambia de una mariposa: sus colores y qué tan rápido aletea. */
interface AspectoMariposa {
  alaArriba: string;
  alaAbajo: string;
  brillo: string;
  /** Duración de un aleteo, por ejemplo "0.21s". */
  aleteo: string;
}

/** Dónde y cómo se ve una mariposa en este cuadro. */
interface CuadroMariposa {
  /** Ancho en píxeles. */
  ancho: number;
  /** Posición, giro y hacia dónde mira. */
  transformacion: string;
}

/** Capa de mariposas. */
@Component({
  selector: 'app-mariposas',
  templateUrl: './mariposas.html',
  styleUrl: './mariposas.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class Mariposas {
  /** Cuántos carritos hay (para elegir a qué ramos volar). */
  readonly carritos = input(1);

  /** La cámara: de ella salen la vista y el tamaño de la pantalla. */
  private readonly camara = inject(CamaraService);

  /** Aspecto de cada mariposa (se elige una vez). */
  protected readonly aspectos: AspectoMariposa[] = Array.from({ length: CANTIDAD }, (_, k) => {
    const [alaArriba, alaAbajo, brillo] = COLORES[k % COLORES.length];
    return { alaArriba, alaAbajo, brillo, aleteo: (0.16 + Math.random() * 0.1).toFixed(2) + 's' };
  });

  /** Posiciones en pantalla; null hasta que la cámara arranca. */
  protected readonly cuadros = signal<CuadroMariposa[] | null>(null);

  /** Estado del vuelo de cada una. */
  private readonly estados: Mariposa[] = this.aspectos.map(() => crearMariposa());

  constructor() {
    const destruir = inject(DestroyRef);
    afterNextRender(() => destruir.onDestroy(iniciarBucleAnimacion((dt) => this.paso(dt))));
  }

  /**
   * Un cuadro: mueve las mariposas y las ubica en la pantalla.
   * @param dt segundos desde el cuadro anterior
   */
  private paso(dt: number): void {
    const vista = this.camara.vista();
    if (!vista) return;
    const pantalla = this.camara.medidasPantalla();
    const carritos = this.carritos();
    const anchoTotal = anchoEscena(carritos);
    // Misma cuenta que hace el navegador con el viewBox: escala y márgenes para centrar.
    const escala = Math.min(pantalla.ancho / vista.ancho, pantalla.alto / vista.alto);
    const margenX = (pantalla.ancho - vista.ancho * escala) / 2;
    const margenY = (pantalla.alto - vista.alto * escala) / 2;

    this.cuadros.set(
      this.estados.map((m) => {
        avanzarMariposa(m, dt, anchoTotal, carritos);
        const ancho = m.tamano * escala * 1.6;
        const vaiven = Math.sin(m.fase * 5) * 4; // sube y baja un poquito al volar
        const x = margenX + (m.x * anchoTotal - vista.x) * escala - ancho / 2;
        const y = margenY + (m.y - vista.y) * escala + vaiven * escala;
        return {
          ancho,
          transformacion: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(m.vx * 0.2).toFixed(1)}deg) scaleX(${m.direccion})`,
        };
      }),
    );
  }
}
