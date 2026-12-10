/**
 * diseno-ramo.service.ts
 * ----------------------
 * Calcula dónde va cada flor de un ramo (la función layout() del prototipo).
 * No dibuja nada: solo hace las cuentas. Los componentes usan el resultado
 * para poner las imágenes.
 *
 * Idea general: las flores se reparten en una espiral, como las semillas de
 * un girasol, dentro de un óvalo. Con un poquito de azar (siempre el mismo,
 * gracias a la semilla) para que no parezca hecho con regla.
 */
import { Injectable } from '@angular/core';
import { MAPA_TIPOS_FLOR } from '../catalogos/tipos-flor';
import { DisenoRamo, PosicionFlor } from '../modelos/diseno-ramo';
import { Ramo } from '../modelos/ramo';
import { crearAleatorio } from './azar';

/** Punto del lienzo donde se juntan los tallos (centro horizontal). */
export const CENTRO_TALLOS_X = 200;
/** Punto del lienzo donde se juntan los tallos (altura). */
export const CENTRO_TALLOS_Y = 398;

/**
 * "Ángulo de oro" en radianes (unos 137,5°). Si cada flor gira este ángulo
 * respecto a la anterior, nunca quedan dos alineadas y se llenan bien los
 * huecos: es el mismo truco que usan los girasoles con sus semillas.
 */
const ANGULO_DE_ORO = 2.39996;

/** Servicio que acomoda las flores de un ramo. */
@Injectable({ providedIn: 'root' })
export class DisenoRamoService {
  /**
   * Calcula el diseño de un ramo.
   * Con las mismas flores y la misma semilla, el resultado es siempre idéntico.
   * @param ramo solo se necesitan sus flores y su semilla
   */
  calcular(ramo: Pick<Ramo, 'flores' | 'semilla'>): DisenoRamo {
    const flores = ramo.flores;
    const cantidad = flores.length;

    // Paso 1: tamaño del óvalo. Con pocas flores es pequeño y crece hasta
    // las 30 flores; de ahí en adelante ya no crece más (k llega a 1).
    const k = Math.min(1, Math.sqrt(cantidad / 30));
    const radioX = 72 + 86 * k;
    const radioY = radioX * 0.86; // un poco más bajo que ancho
    // El centro del óvalo queda arriba del punto donde se juntan los tallos.
    const centroY = CENTRO_TALLOS_Y - radioY - 58;

    // Paso 2: tamaño de cada flor. Más flores → flores más pequeñas, para que
    // quepan. Se limita entre 0.42 y 1.25 para que nunca sean diminutas ni gigantes.
    const escalaBase = Math.min(
      1.25,
      Math.max(0.42, 1.15 * Math.sqrt(14 / Math.max(cantidad, 1))),
    );

    // Paso 3: el azar con semilla. Se multiplica por un número primo (7919)
    // para que semillas parecidas (1, 2, 3…) den ramos bien distintos.
    const azar = crearAleatorio((ramo.semilla || 1) * 7919);

    const posiciones = flores.map((flor, i): PosicionFlor => {
      // Paso 4: la espiral. Cada flor gira el ángulo de oro (más un poquito
      // de azar) y se aleja del centro según la raíz de su número. La raíz
      // hace que las flores queden igual de apretadas en todo el óvalo.
      // OJO: el orden de las llamadas a azar() no se puede cambiar, o los
      // ramos ya guardados se acomodarían distinto.
      const angulo = i * ANGULO_DE_ORO + azar() * 0.3;
      const distancia = Math.sqrt((i + 0.5) / cantidad) * 0.92;
      let x = CENTRO_TALLOS_X + Math.cos(angulo) * radioX * distancia + (azar() - 0.5) * 12;
      let y = centroY + Math.sin(angulo) * radioY * distancia + (azar() - 0.5) * 12;
      const azarGiro = azar();
      const azarTamano = azar();

      // Paso 5: si la flor fue arrastrada a mano en el taller, gana esa posición.
      if (Number.isFinite(flor.x) && Number.isFinite(flor.y)) {
        x = flor.x as number;
        y = flor.y as number;
      }

      // Paso 6: inclinación. Se calcula el ángulo desde el punto de los tallos
      // hasta la flor, para que "salga" del ramo como si tuviera tallo.
      // Las espigas (lavanda, tulipán…) se inclinan casi todo ese ángulo; las
      // demás solo la mitad, más un giro al azar de hasta ±9°.
      const anguloTallo = (Math.atan2(x - CENTRO_TALLOS_X, CENTRO_TALLOS_Y - y) * 180) / Math.PI;
      const esEspiga = MAPA_TIPOS_FLOR.get(flor.t)?.espiga ?? false;
      const rotacion = esEspiga
        ? anguloTallo * 0.9
        : anguloTallo * 0.45 + (azarGiro - 0.5) * 18;

      // Paso 7: cada flor es entre 90 % y 110 % del tamaño base.
      const escala = escalaBase * (0.9 + azarTamano * 0.2);

      return { x, y, rotacion, escala };
    });

    return { radioX, radioY, centroY, escalaBase, posiciones };
  }

  /**
   * Calcula las 8 hojas verdes que asoman detrás de las flores, repartidas
   * en un abanico por el borde de arriba del óvalo.
   * Usa otro azar con semilla (distinto al de las flores) para que también
   * salgan siempre iguales.
   * @param ramo solo se necesitan sus flores y su semilla
   * @param diseno el diseño ya calculado con calcular()
   * @returns lista vacía si el ramo no tiene flores
   */
  calcularHojas(ramo: Pick<Ramo, 'flores' | 'semilla'>, diseno: DisenoRamo): Hoja[] {
    if (ramo.flores.length === 0) return [];
    const azar = crearAleatorio((ramo.semilla || 1) * 31 + 7);
    const hojas: Hoja[] = [];
    for (let i = 0; i < 8; i++) {
      // El ángulo va de un poco más allá de la derecha (0°) hasta la izquierda
      // (180°) por arriba: Math.PI radianes son 180°. El signo menos lo pone arriba.
      const angulo = -Math.PI * (-0.04 + (1.08 * i) / 7) + (azar() - 0.5) * 0.2;
      const x = CENTRO_TALLOS_X + Math.cos(angulo) * diseno.radioX * 0.92;
      const y = diseno.centroY + Math.sin(angulo) * diseno.radioY * 0.9;
      hojas.push({
        x,
        y: y + 20,
        // Cada hoja apunta hacia afuera, desde el punto donde se juntan los tallos.
        rotacion: (Math.atan2(x - CENTRO_TALLOS_X, CENTRO_TALLOS_Y - y) * 180) / Math.PI,
        escala: 0.8 + diseno.escalaBase * 0.4,
        // Se alternan dos verdes para que no se vean todas iguales.
        color: i % 2 ? '#4e6e35' : '#3f5c2b',
      });
    }
    return hojas;
  }
}

/** Una hoja verde detrás de las flores. */
export interface Hoja {
  /** Posición horizontal de la base de la hoja. */
  x: number;
  /** Posición vertical de la base de la hoja. */
  y: number;
  /** Giro en grados. */
  rotacion: number;
  /** Tamaño. */
  escala: number;
  /** Color de relleno. */
  color: string;
}
