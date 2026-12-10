/**
 * lienzo-ramo.ts
 * --------------
 * Organismo: dibuja UN ramo completo (hojas, tallos, flores, envoltura,
 * cinta y moño) sobre un lienzo de 400 × 560. Es la función bouquetSVG()
 * del prototipo.
 *
 * Se usa en tres lugares, con el mismo dibujo:
 *   - 'miniatura': ramitos pequeños en el carrito.
 *   - 'ver': el ramo grande del visor; las flores con enlace "laten" y se pueden tocar.
 *   - 'editar': el ramo del taller, con la flor elegida marcada con un círculo punteado.
 *
 * Va dentro de un <svg> (selector "g[appLienzoRamo]"). Las imágenes de flores
 * y el filtro de acuarela vienen de la biblioteca de flores.
 *
 * Orden de dibujo (lo de abajo tapa lo de arriba):
 *   1. hojas y tallos (con efecto acuarela)
 *   2. parte de atrás del cono de papel
 *   3. flores, de la más alta a la más baja
 *   4. parte de adelante del cono (o el jarrón), que tapa los tallos
 *   5. cinta y moño (con efecto acuarela)
 *   6. círculo punteado de la flor elegida
 */
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { CINTAS } from '../../../core/catalogos/cintas';
import { ENVOLTURA_POR_DEFECTO, MAPA_ENVOLTURAS, rutaImagenEnvoltura } from '../../../core/catalogos/envolturas';
import { Ramo } from '../../../core/modelos/ramo';
import { CENTRO_TALLOS_X, CENTRO_TALLOS_Y, DisenoRamoService } from '../../../core/servicios/diseno-ramo.service';
import { dominioDe } from '../../../core/servicios/formato';

/** Para qué se está dibujando el ramo. */
export type ModoLienzo = 'miniatura' | 'ver' | 'editar';

/** Lo único que hace falta de un ramo para dibujarlo. */
export type DatosDibujoRamo = Pick<Ramo, 'flores' | 'semilla' | 'envoltura' | 'cinta'>;

/** Una flor ya ubicada, lista para la plantilla. */
interface FlorDibujada {
  /** Posición de la flor en ramo.flores (sirve para saber cuál se tocó). */
  indice: number;
  /** Atributo transform: dónde va, cuánto gira y qué tamaño tiene. */
  transformacion: string;
  /** Referencia a la imagen de la biblioteca, por ejemplo "#f-rosa-0". */
  imagen: string;
  /** Enlace, solo en modo 'ver' y si la flor tiene uno. */
  enlace?: string;
  /** Texto del globito al pasar el mouse. */
  titulo: string;
  /** Retraso del latido, para que no laten todas a la vez. */
  retraso: string;
}

/** Datos de la envoltura según su forma. */
type EnvolturaDibujada =
  | { forma: 'cono'; imagen: string; x: number; y: number; ancho: number; alto: number; recorteY: number; banda: string; lazo: string }
  | { forma: 'jarron'; imagen: string; x: number; y: number; ancho: number; alto: number }
  | { forma: 'amarrado'; lazo: string };

/** Posición provisional de una flor que se está arrastrando. */
export interface PosicionTemporal {
  /** Qué flor. */
  indice: number;
  /** Dónde está ahora. */
  x: number;
  y: number;
}

/** Contador para dar un id único a cada recorte (clipPath) de la página. */
let siguienteRecorte = 0;

/** Redondea a 1 decimal, para que los atributos del SVG no queden larguísimos. */
const n = (valor: number): number => Math.round(valor * 10) / 10;

/** Dibujo de un ramo. */
@Component({
  selector: 'g[appLienzoRamo]',
  templateUrl: './lienzo-ramo.html',
  styleUrl: './lienzo-ramo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LienzoRamo {
  /** Hace las cuentas de dónde va cada flor. */
  private readonly diseno = inject(DisenoRamoService);

  /** El ramo a dibujar. */
  readonly ramo = input.required<DatosDibujoRamo>();
  /** Para qué se dibuja (cambia detalles como el latido o el círculo de selección). */
  readonly modo = input<ModoLienzo>('miniatura');
  /** Índice de la flor elegida en el taller (-1 = ninguna). */
  readonly seleccionada = input(-1);
  /**
   * Mientras se arrastra una flor en el taller, su posición provisional.
   * Solo se mueve esa flor (con su mismo giro y tamaño); los tallos se
   * recalculan al soltarla, igual que en el prototipo.
   */
  readonly posicionTemporal = input<PosicionTemporal | null>(null);

  /**
   * Id único del recorte del cono. Hace falta porque en la página puede haber
   * muchos ramos a la vez y cada id de SVG debe ser único.
   */
  protected readonly idRecorte = `recorte-ramo-${++siguienteRecorte}`;

  /** Todo lo que necesita la plantilla, recalculado solo cuando cambia el ramo. */
  protected readonly dibujo = computed(() => {
    const ramo = this.ramo();
    const modo = this.modo();
    const diseno = this.diseno.calcular(ramo);
    const envoltura = MAPA_ENVOLTURAS.get(ramo.envoltura) ?? MAPA_ENVOLTURAS.get(ENVOLTURA_POR_DEFECTO)!;
    const colorCinta = (CINTAS[ramo.cinta] ?? CINTAS[0]).color;
    const bx = CENTRO_TALLOS_X;
    const by = CENTRO_TALLOS_Y;

    // --- Hojas ---
    const hojas = this.diseno.calcularHojas(ramo, diseno).map((h) => ({
      transformacion: `translate(${n(h.x)} ${n(h.y)}) rotate(${n(h.rotacion)}) scale(${n(h.escala)})`,
      color: h.color,
    }));

    // --- Tallos ---
    // Cada tallo es una curva desde la flor hasta el punto donde se juntan,
    // y luego una recta hacia abajo. En un jarrón terminan más arriba (adentro
    // del jarrón); en el frasco de vidrio llegan casi al fondo porque se ven.
    const finTallos = envoltura.esVidrio ? by + 118 : envoltura.forma === 'jarron' ? by + 20 : by + 140;
    const tallos = diseno.posiciones.map((p) => {
      const desvio = (p.x - bx) * 0.07; // los tallos se abren un poquito hacia abajo
      return (
        `M${n(p.x)} ${n(p.y)}` +
        `Q${n(p.x * 0.35 + bx * 0.65)} ${n((p.y + by) / 2)} ${n(bx + desvio)} ${by}` +
        `L${n(bx + desvio * 2.6)} ${finTallos}`
      );
    });

    // --- Flores ---
    // Se dibujan de la más alta (y menor) a la más baja, para que las de
    // abajo queden por delante, como en un ramo de verdad.
    const orden = diseno.posiciones.map((_, i) => i).sort((a, b) => diseno.posiciones[a].y - diseno.posiciones[b].y);
    const temporal = this.posicionTemporal();
    const flores: FlorDibujada[] = orden.map((i) => {
      const flor = ramo.flores[i];
      const p = diseno.posiciones[i];
      // Si esta flor se está arrastrando, se dibuja donde está el dedo.
      const x = temporal?.indice === i ? temporal.x : p.x;
      const y = temporal?.indice === i ? temporal.y : p.y;
      return {
        indice: i,
        transformacion: `translate(${n(x)} ${n(y)}) rotate(${n(p.rotacion)}) scale(${p.escala.toFixed(2)})`,
        imagen: `#f-${flor.t}-${flor.c}`,
        enlace: modo === 'ver' ? flor.u : undefined,
        titulo: flor.ti || dominioDe(flor.u),
        retraso: `${-(i % 7) * 0.4}s`,
      };
    });

    // --- Envoltura ---
    let dibujoEnvoltura: EnvolturaDibujada;
    if (envoltura.forma === 'cono' && envoltura.imagen) {
      // El cono mide 232 de alto y su ancho crece con el ramo (entre 150 y 270).
      const alto = 232;
      const arriba = by - 86;
      const ancho = Math.max(150, Math.min(270, diseno.radioX * 1.65));
      // La cinta se pone a cierta altura del cono. Como el cono se angosta
      // hacia abajo, se calcula su medio ancho a esa altura (t = qué tan abajo, de 0 a 1).
      const yCinta = by + 22;
      const medio1 = (ancho / 2) * (1 - (yCinta - arriba) / alto) * 0.9 + 5;
      const medio2 = (ancho / 2) * (1 - (yCinta + 12 - arriba) / alto) * 0.9 + 5;
      dibujoEnvoltura = {
        forma: 'cono',
        imagen: rutaImagenEnvoltura(envoltura.clave),
        x: n(bx - ancho / 2),
        y: arriba,
        ancho: n(ancho),
        alto,
        // La parte de adelante es la misma imagen, pero recortada desde el 26 % de su alto hacia abajo.
        recorteY: n(arriba + alto * 0.26),
        banda:
          `M${n(bx - medio1)} ${yCinta}Q${bx} ${yCinta + 7} ${n(bx + medio1)} ${yCinta}` +
          `L${n(bx + medio2)} ${yCinta + 12}Q${bx} ${yCinta + 19} ${n(bx - medio2)} ${yCinta + 12}Z`,
        lazo: `translate(${bx + 4} ${yCinta + 6}) scale(.85)`,
      };
    } else if (envoltura.forma === 'jarron' && envoltura.imagen && envoltura.altoJarron) {
      const alto = envoltura.altoJarron;
      const ancho = (alto * envoltura.imagen.ancho) / envoltura.imagen.alto;
      dibujoEnvoltura = { forma: 'jarron', imagen: rutaImagenEnvoltura(envoltura.clave), x: n(bx - ancho / 2), y: by - 24, ancho: n(ancho), alto };
    } else {
      dibujoEnvoltura = { forma: 'amarrado', lazo: `translate(${bx} ${by + 4}) scale(.8)` };
    }

    // --- Círculo de la flor elegida (solo en el taller) ---
    const sel = this.seleccionada();
    const pSel = modo === 'editar' && sel >= 0 ? diseno.posiciones[sel] : undefined;
    const anillo = pSel ? { x: n(pSel.x), y: n(pSel.y), radio: n(38 * pSel.escala + 6) } : null;

    return {
      hojas,
      tallos,
      grosorTallo: n(1.3 + diseno.escalaBase * 1.3),
      flores,
      envoltura: dibujoEnvoltura,
      colorCinta,
      centroX: bx,
      baseY: by,
      anillo,
    };
  });
}
