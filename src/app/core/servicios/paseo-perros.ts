/**
 * paseo-perros.ts
 * ---------------
 * El paseo de los perritos por el andén (copiado de DOGS/dogTarget/dogStep
 * del prototipo). Funciones puras de cálculo; el componente Perros las usa
 * en cada cuadro para dibujarlos.
 *
 * Cómo pasea un perro:
 *   - Se queda quieto un rato (pausa) y luego elige un punto del andén.
 *   - Camina hacia allá a su velocidad, alternando dos dibujos de las patas
 *     cada 0,13 s y saltando un poquito, como si trotara.
 *   - Al llegar, vuelve a hacer una pausa.
 */
import { SEPARACION_CARRITOS, X_PRIMER_CARRITO, Y_PISO } from '../catalogos/escena';
import { Azar } from './vuelo-mariposas';

/** Datos fijos de cada perro (tamaño de su dibujo, escala, dónde pisa y qué tan rápido va). */
export interface RazaPerro {
  /** Nombre, también sirve de identificador. */
  nombre: 'pug' | 'pastor';
  /** Tamaño del dibujo original. */
  ancho: number;
  alto: number;
  /** Escala a la que se dibuja en la escena. */
  escala: number;
  /** Altura (y) de las patas en la escena. */
  yPie: number;
  /** Unidades por segundo. */
  velocidad: number;
}

/** Los dos perros: un pug y un pastor alemán. */
export const RAZAS: readonly RazaPerro[] = [
  { nombre: 'pug', ancho: 330, alto: 402, escala: 0.36, yPie: Y_PISO + 168, velocidad: 62 },
  { nombre: 'pastor', ancho: 345, alto: 450, escala: 0.5, yPie: Y_PISO + 205, velocidad: 78 },
];

/** Estado de un perro (se modifica en cada cuadro). */
export interface Perro {
  /** Posición horizontal en la escena. */
  x: number;
  /** Hacia dónde mira: 1 derecha, -1 izquierda. */
  direccion: 1 | -1;
  /** A dónde camina. */
  destino: number;
  /** Segundos que le faltan de pausa (0 = caminando). */
  pausa: number;
  /** Reloj de la caminata, para el trote y las patas. */
  fase: number;
  /** Cuál dibujo de las patas se ve (0 o 1). */
  cuadro: 0 | 1;
  /** true si está caminando en este cuadro. */
  caminando: boolean;
}

/** Cada cuánto se cambia el dibujo de las patas (segundos). */
const DURACION_PASO = 0.13;

/**
 * Crea un perro en un punto al azar cerca del primer carrito.
 * @param azar generador de números al azar
 */
export function crearPerro(azar: Azar = Math.random): Perro {
  const x = X_PRIMER_CARRITO + 200 + azar() * 500;
  return { x, direccion: azar() < 0.5 ? -1 : 1, destino: x, pausa: 1 + azar() * 2, fase: 0, cuadro: 0, caminando: false };
}

/**
 * Borde izquierdo y derecho por donde puede caminar.
 * @param carritos cuántos carritos hay
 */
export function limitesPaseo(carritos: number): { desde: number; hasta: number } {
  return { desde: X_PRIMER_CARRITO - 60, hasta: X_PRIMER_CARRITO + carritos * SEPARACION_CARRITOS + 300 };
}

/**
 * Mueve un perro un cuadro hacia adelante.
 * @param p el perro (se modifica)
 * @param raza sus datos fijos
 * @param dt segundos desde el cuadro anterior
 * @param carritos cuántos carritos hay (el andén crece con ellos)
 * @param azar generador de números al azar
 */
export function avanzarPerro(p: Perro, raza: RazaPerro, dt: number, carritos: number, azar: Azar = Math.random): void {
  p.caminando = false;
  if (p.pausa > 0) {
    p.pausa -= dt;
    if (p.pausa <= 0) elegirDestino(p, carritos, azar);
  } else {
    const dx = p.destino - p.x;
    if (Math.abs(dx) < 4) {
      // Llegó: descansa entre 1,5 y 5,5 segundos.
      p.pausa = 1.5 + azar() * 4;
    } else {
      p.direccion = dx > 0 ? 1 : -1;
      p.x += p.direccion * Math.min(Math.abs(dx), raza.velocidad * dt);
      p.caminando = true;
    }
  }

  if (p.caminando) {
    p.fase += dt;
    p.cuadro = (Math.floor(p.fase / DURACION_PASO) % 2) as 0 | 1;
  } else {
    p.cuadro = 0; // quieto: las patas en su posición normal
  }
}

/**
 * Cuánto sube el cuerpo al trotar (negativo = hacia arriba). Quieto, nada.
 * @param p el perro
 */
export function saltoTrote(p: Perro): number {
  return p.caminando ? Math.abs(Math.sin(p.fase * 24)) * -6 : 0;
}

/**
 * Elige un punto del andén a donde caminar, al menos a 120 de distancia
 * (si quedó muy cerca, lo corre 220 para que el paseo se note).
 * @param p el perro
 * @param carritos cuántos carritos hay
 * @param azar generador de números al azar
 */
function elegirDestino(p: Perro, carritos: number, azar: Azar): void {
  const { desde, hasta } = limitesPaseo(carritos);
  p.destino = desde + azar() * (hasta - desde);
  if (Math.abs(p.destino - p.x) < 120) p.destino = p.x + (p.destino > p.x ? 220 : -220);
}
