/**
 * vuelo-mariposas.ts
 * ------------------
 * El vuelo de las mariposas (copiado de flies/newTarget/flyLoop del prototipo).
 * Son funciones puras de cálculo: no dibujan nada ni saben de Angular, así
 * que se pueden probar solas. El componente Mariposas las llama en cada cuadro.
 *
 * Cómo vuela una mariposa:
 *   - Elige un puesto del carrito al azar (tenga ramo o no) y vuela hacia él,
 *     con un vaivén suave (senos y cosenos) para que no vaya en línea recta.
 *   - Al llegar (a menos de 35 unidades) se queda revoloteando un rato y
 *     luego elige otro puesto.
 */
import { RAMOS_POR_CARRITO } from '../catalogos/puestos-carrito';
import { lugarDelPuesto } from '../catalogos/escena';

/** Función que da un número al azar entre 0 y 1 (Math.random, o una fija en las pruebas). */
export type Azar = () => number;

/**
 * Estado de una mariposa. Se modifica en cada cuadro (no se copia) porque
 * cambia 60 veces por segundo y crear objetos nuevos sería un desperdicio.
 */
export interface Mariposa {
  /** Posición horizontal como fracción del ancho de la escena (0 a 1). */
  x: number;
  /** Posición vertical en unidades de la escena. */
  y: number;
  /** Velocidad horizontal y vertical (unidades por segundo). */
  vx: number;
  vy: number;
  /** Reloj propio, para el vaivén. */
  fase: number;
  /** Tamaño (cada una es un poco distinta). */
  tamano: number;
  /** Hacia dónde mira: 1 derecha, -1 izquierda. */
  direccion: 1 | -1;
  /** A dónde va; null si todavía no tiene destino. */
  destino: { x: number; y: number } | null;
  /** Cuánto lleva esperando en su destino (segundos). */
  espera: number;
}

/** Distancia a la que se considera que ya llegó. */
const DISTANCIA_LLEGADA = 35;

/**
 * Crea una mariposa en un lugar al azar.
 * @param azar generador de números al azar
 */
export function crearMariposa(azar: Azar = Math.random): Mariposa {
  return {
    x: 0.1 + azar() * 0.6,
    y: 450 + azar() * 300,
    vx: 0,
    vy: 0,
    fase: azar() * 9,
    tamano: 24 + azar() * 12,
    direccion: 1,
    destino: null,
    espera: 0,
  };
}

/**
 * Elige un punto cerca de un puesto al azar, a la altura de las flores.
 * @param carritos cuántos carritos hay
 * @param azar generador de números al azar
 */
export function destinoAlAzar(carritos: number, azar: Azar = Math.random): { x: number; y: number } {
  const k = Math.floor(azar() * carritos * RAMOS_POR_CARRITO);
  const lugar = lugarDelPuesto(Math.floor(k / RAMOS_POR_CARRITO), k % RAMOS_POR_CARRITO);
  return {
    x: lugar.centroX + (azar() - 0.5) * 60,
    y: lugar.base - lugar.alto * 0.7 + (azar() - 0.5) * 60,
  };
}

/**
 * Mueve una mariposa un cuadro hacia adelante.
 * @param m la mariposa (se modifica)
 * @param dt segundos desde el cuadro anterior
 * @param anchoEscena ancho total de la escena
 * @param carritos cuántos carritos hay (para elegir destino)
 * @param azar generador de números al azar
 */
export function avanzarMariposa(m: Mariposa, dt: number, anchoEscena: number, carritos: number, azar: Azar = Math.random): void {
  m.fase += dt;
  if (!m.destino) nuevoDestino(m, carritos, azar);
  const destino = m.destino!;
  const x = m.x * anchoEscena;
  const dx = destino.x - x;
  const dy = destino.y - m.y;
  const distancia = Math.hypot(dx, dy);

  // Ya llegó: espera un rato (entre 1,5 y 4,5 s) y busca otro puesto.
  if (distancia < DISTANCIA_LLEGADA) {
    m.espera += dt;
    if (m.espera > 1.5 + azar() * 3) nuevoDestino(m, carritos, azar);
  }

  // Cerca del destino tira menos hacia él, para que revolotee alrededor.
  const tiron = distancia < DISTANCIA_LLEGADA ? 0.2 : 1;
  const d = Math.max(distancia, 1);
  // La velocidad se acerca poco a poco a la deseada (por eso las curvas suaves).
  m.vx += ((dx / d) * 70 * tiron + Math.sin(m.fase * 2.1 + m.tamano) * 35 - m.vx) * dt * 1.4;
  m.vy += ((dy / d) * 55 * tiron + Math.cos(m.fase * 2.7 + m.tamano) * 28 - m.vy) * dt * 1.4;

  m.x = (x + m.vx * dt) / anchoEscena;
  m.y += m.vy * dt;
  // Solo se voltea si va de lado con decisión (si no, temblaría).
  if (Math.abs(m.vx) > 4) m.direccion = m.vx > 0 ? 1 : -1;
}

/**
 * Le da un destino nuevo a la mariposa.
 * @param m la mariposa
 * @param carritos cuántos carritos hay
 * @param azar generador de números al azar
 */
function nuevoDestino(m: Mariposa, carritos: number, azar: Azar): void {
  m.destino = destinoAlAzar(carritos, azar);
  m.espera = 0;
}
