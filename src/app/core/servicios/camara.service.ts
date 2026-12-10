/**
 * camara.service.ts
 * -----------------
 * La "cámara" de la sala: decide qué pedazo de la escena se ve en pantalla.
 *
 * ¿Cómo funciona? El <svg> de la sala tiene un atributo viewBox con cuatro
 * números: x, y, ancho y alto. Es como un rectángulo que se pone encima de
 * la escena: lo que queda adentro se estira para llenar la pantalla.
 *   - Rectángulo más PEQUEÑO → se ve menos escena, más grande → zoom adentro.
 *   - Rectángulo más GRANDE  → se ve más escena → zoom afuera.
 *   - Mover el rectángulo    → la vista se desplaza (paneo).
 *
 * La cámara guarda dos rectángulos:
 *   - objetivo: a dónde queremos llegar (cambia de golpe con la rueda, el arrastre…).
 *   - vista: lo que se ve AHORA. Cada cuadro de animación se acerca un 16 %
 *     al objetivo, y por eso el movimiento se ve suave.
 *
 * Este servicio no toca el DOM: el componente escena-sala le pasa los
 * eventos ya convertidos a coordenadas de la escena.
 */
import { Injectable, computed, signal } from '@angular/core';
import { ANCHO_CARRITO, X_PRIMER_CARRITO, Y_PISO, anchoEscena, xCarrito } from '../catalogos/escena';

/** Un rectángulo de la escena (lo mismo que los 4 números del viewBox). */
export interface Caja {
  /** Borde izquierdo. */
  x: number;
  /** Borde de arriba. */
  y: number;
  /** Ancho. */
  ancho: number;
  /** Alto. */
  alto: number;
}

/** Lo más cerca que se puede llegar: nunca se ven menos de 420 unidades de ancho. */
export const ANCHO_MINIMO_CAMARA = 420;
/** Si se ve menos del 72 % de la vista inicial, se considera que estamos "acercados". */
const UMBRAL_ACERCADO = 0.72;
/** Qué fracción del camino al objetivo se avanza en cada cuadro de animación. */
const SUAVIDAD = 0.16;
/**
 * Alto que se muestra en computador: algo de pared arriba (para que el título
 * de la página no quede encima del toldo del carrito) y poco empedrado abajo.
 */
const ARRIBA_COMPUTADOR = 100;
const ABAJO_COMPUTADOR = Y_PISO + 314;

/** Servicio que maneja el zoom y el paneo de la sala. */
@Injectable({ providedIn: 'root' })
export class CamaraService {
  /** Tamaño en píxeles del <svg> en pantalla. */
  private readonly pantalla = signal({ ancho: 1, alto: 1 });
  /** Ancho total de la escena (crece cuando hay más carritos). */
  private readonly anchoDeEscena = signal(900);
  /**
   * La cámara solo puede arrancar cuando conoce LAS DOS medidas: la de la
   * pantalla y la de la escena. Si arrancara antes, encuadraría una escena
   * del tamaño equivocado.
   */
  private pantallaConocida = false;
  private escenaConocida = false;

  /** Rectángulo que se ve ahora mismo (null hasta que se conoce el tamaño de pantalla). */
  private readonly vistaActual = signal<Caja | null>(null);
  /** Rectángulo al que se está yendo. */
  private readonly objetivoActual = signal<Caja | null>(null);

  /** Lo que se ve ahora (solo lectura para los componentes). */
  readonly vista = this.vistaActual.asReadonly();
  /** A dónde va la cámara (solo lectura; útil para las pruebas). */
  readonly objetivo = this.objetivoActual.asReadonly();
  /** Tamaño del <svg> en pantalla (lo usan las mariposas para ubicarse). */
  readonly medidasPantalla = this.pantalla.asReadonly();

  /** El texto del atributo viewBox, por ejemplo "-170 92.4 2130 1331.25". */
  readonly viewBox = computed(() => {
    const v = this.vistaActual();
    return v ? [v.x, v.y, v.ancho, v.alto].map((n) => n.toFixed(2)).join(' ') : null;
  });

  /** true si la cámara está acercada (se esconde el título, se pueden abrir ramos…). */
  readonly acercada = computed(() => {
    const v = this.vistaActual();
    return v !== null && v.ancho < this.vistaInicial().ancho * UMBRAL_ACERCADO;
  });

  /**
   * Si el sistema pide "reducir movimiento", la cámara salta sin animar,
   * igual que el prototipo. (Las mariposas y perritos SÍ se animan siempre.)
   */
  private readonly sinAnimacion =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /**
   * Carrito al que hay que ir apenas la cámara arranque (si se pidió antes de
   * conocer las medidas, por ejemplo al volver del taller).
   */
  private carritoPendiente: number | null = null;
  /** Número de la animación en curso, para poder cancelarla. */
  private cuadroPendiente = 0;

  /**
   * Avisa el tamaño del <svg> en pantalla. Se llama al empezar y cada vez
   * que cambia (girar el celular, cambiar el tamaño de la ventana).
   * Mantiene el centro y el ancho de lo que se veía y ajusta el alto.
   * @param ancho ancho en píxeles
   * @param alto alto en píxeles
   */
  ajustarPantalla(ancho: number, alto: number): void {
    this.pantalla.set({ ancho: Math.max(1, ancho), alto: Math.max(1, alto) });
    this.pantallaConocida = true;
    const objetivo = this.objetivoActual();
    if (!objetivo) {
      this.iniciarSiSePuede();
      return;
    }
    const proporcion = this.proporcion();
    const centroX = objetivo.x + objetivo.ancho / 2;
    const centroY = objetivo.y + objetivo.alto / 2;
    const alto2 = objetivo.ancho / proporcion;
    this.objetivoActual.set(
      this.limitar({ x: centroX - objetivo.ancho / 2, y: centroY - alto2 / 2, ancho: objetivo.ancho, alto: alto2 }),
    );
    // Al cambiar el tamaño se salta directo, sin animación, para que no "tiemble".
    this.vistaActual.set(this.objetivoActual());
  }

  /**
   * Avisa el ancho de la escena (cambia cuando aparece un carrito nuevo).
   * @param ancho ancho total en unidades de la escena
   */
  ajustarEscena(ancho: number): void {
    this.anchoDeEscena.set(ancho);
    this.escenaConocida = true;
    if (!this.objetivoActual()) {
      this.iniciarSiSePuede();
      return;
    }
    this.cambiarObjetivo(this.objetivoActual()!);
  }

  /**
   * Zoom alrededor de un punto: ese punto se queda quieto bajo el cursor y
   * todo lo demás se acerca o se aleja de él.
   * @param x punto en coordenadas de la escena
   * @param y punto en coordenadas de la escena
   * @param factor menor que 1 acerca, mayor que 1 aleja (0.5 = el doble de cerca)
   */
  zoomEn(x: number, y: number, factor: number): void {
    const t = this.objetivoActual();
    if (!t) return;
    // Primero se limita el ancho nuevo y se recalcula el factor real que se
    // pudo aplicar; si no, en el tope el punto bajo el cursor se "resbalaría".
    const lejos = this.vistaLejana();
    const anchoNuevo = Math.max(ANCHO_MINIMO_CAMARA, Math.min(lejos.ancho, t.ancho * factor));
    const k = anchoNuevo / t.ancho;
    // La distancia del punto al borde se multiplica por k: así el punto queda en su sitio.
    this.cambiarObjetivo({
      x: x - (x - t.x) * k,
      y: y - (y - t.y) * k,
      ancho: t.ancho * k,
      alto: t.alto * k,
    });
  }

  /**
   * Mueve la vista al arrastrar.
   * @param dxPixeles cuántos píxeles se movió el dedo/mouse a lo ancho
   * @param dyPixeles cuántos píxeles se movió a lo alto
   */
  mover(dxPixeles: number, dyPixeles: number): void {
    const t = this.objetivoActual();
    const v = this.vistaActual();
    if (!t || !v) return;
    // Cuántas unidades de escena equivalen a un píxel ahora mismo.
    const { ancho, alto } = this.pantalla();
    const unidadesPorPixel = Math.max(v.ancho / ancho, v.alto / alto);
    // Arrastrar a la derecha mueve la escena a la derecha, o sea, la cámara a la izquierda (por eso el signo menos).
    this.cambiarObjetivo({ ...t, x: t.x - dxPixeles * unidadesPorPixel, y: t.y - dyPixeles * unidadesPorPixel });
  }

  /**
   * Se acerca a un carrito (lo que pasa al hacer clic en él desde lejos).
   * @param indice número del carrito
   */
  irACarrito(indice: number): void {
    if (!this.objetivoActual()) {
      this.carritoPendiente = indice;
      return;
    }
    const proporcion = this.proporcionLejana();
    const { ancho: anchoPantalla, alto: altoPantalla } = this.pantalla();
    if (anchoPantalla < altoPantalla) {
      // Celular: se acerca a las repisas con los ramos (la parte de atrás del
      // carrito), no al carrito entero, que ya se ve completo desde el inicio.
      const anchoRepisas = 780;
      const altoVista = anchoRepisas / proporcion;
      this.cambiarObjetivo({ x: xCarrito(indice) + 400 - anchoRepisas / 2, y: Y_PISO - 230 - altoVista / 2, ancho: anchoRepisas, alto: altoVista });
      return;
    }
    const centroX = xCarrito(indice) + ANCHO_CARRITO / 2;
    const centroY = Y_PISO - 230;
    let ancho = 1250;
    let alto = ancho / proporcion;
    // En pantallas muy anchas se asegura un alto mínimo para que quepa el carrito entero.
    if (alto < 640) {
      alto = 640;
      ancho = alto * proporcion;
    }
    this.cambiarObjetivo({ x: centroX - ancho / 2, y: centroY - alto / 2, ancho, alto });
  }

  /** Vuelve a la vista del comienzo (lo que hace la tecla Esc). */
  volverAlInicio(): void {
    if (!this.objetivoActual()) return;
    this.cambiarObjetivo(this.vistaInicial());
  }

  /**
   * La vista más lejana posible: toda la escena, de la pared hasta un poco
   * del andén. Su borde derecho queda justo en el borde de la esquina de
   * azulejos: si la pantalla es más ancha que la escena, lo que sobra se
   * agrega a la izquierda (más pared), nunca después de la esquina.
   */
  vistaLejana(): Caja {
    const borde = this.bordeDerecho();
    return alinearALaDerecha(this.encajar(-170, borde, ARRIBA_COMPUTADOR, ABAJO_COMPUTADOR), borde);
  }

  /** Dónde termina la escena: el borde derecho de la esquina de azulejos (ver escena-sala.ts). */
  private bordeDerecho(): number {
    return this.anchoDeEscena() + 12;
  }

  /**
   * La vista con que se empieza. En celular (pantalla más alta que ancha)
   * muestra solo el primer carrito. En computador muestra la calle como si
   * hubiera un solo carrito: si hay varios, no se encogen todos para caber
   * (se verían diminutos y amontonados); los demás se ven con la rueda o arrastrando.
   */
  vistaInicial(): Caja {
    const { ancho, alto } = this.pantalla();
    if (ancho < alto) {
      // Celular: el carrito casi de borde a borde, centrado en su altura (no en la pared).
      return this.encajar(X_PRIMER_CARRITO - 30, X_PRIMER_CARRITO + ANCHO_CARRITO + 30, Y_PISO - 380, Y_PISO + 60);
    }
    // Con un solo carrito se ve la escena completa, pegada a la esquina de azulejos.
    if (this.anchoDeEscena() <= anchoEscena(1)) return this.vistaLejana();
    return this.encajar(-170, anchoEscena(1) + 12, ARRIBA_COMPUTADOR, ABAJO_COMPUTADOR);
  }

  /** Pone la cámara en la vista inicial sin animación, si ya se conocen las dos medidas. */
  private iniciarSiSePuede(): void {
    if (!this.pantallaConocida || !this.escenaConocida) return;
    const inicio = this.vistaInicial();
    this.objetivoActual.set(inicio);
    this.vistaActual.set(inicio);
    if (this.carritoPendiente !== null) {
      const pendiente = this.carritoPendiente;
      this.carritoPendiente = null;
      this.irACarrito(pendiente);
    }
  }

  /**
   * Fija un objetivo nuevo (ya limitado) y arranca la animación hacia él.
   * @param caja el rectángulo deseado
   */
  private cambiarObjetivo(caja: Caja): void {
    this.objetivoActual.set(this.limitar(caja));
    this.animar();
  }

  /**
   * Devuelve el rectángulo más pequeño que contiene la zona pedida y que
   * tiene la misma forma (proporción) que la pantalla. Si la pantalla es más
   * ancha que la zona, se agranda a lo ancho; si es más alta, a lo alto.
   * (fitVB en el prototipo.)
   */
  private encajar(x0: number, x1: number, y0: number, y1: number): Caja {
    const anchoZona = x1 - x0;
    const altoZona = y1 - y0;
    const proporcion = this.proporcion();
    if (proporcion > anchoZona / altoZona) {
      const ancho = altoZona * proporcion;
      return { x: x0 - (ancho - anchoZona) / 2, y: y0, ancho, alto: altoZona };
    }
    const alto = anchoZona / proporcion;
    return { x: x0, y: (y0 + y1) / 2 - alto / 2, ancho: anchoZona, alto };
  }

  /**
   * Mantiene un rectángulo dentro de los límites (clampT en el prototipo):
   *   1. El ancho queda entre 420 y el de la vista lejana (ni muy cerca ni muy lejos).
   *   2. El alto se recalcula para conservar la forma de la pantalla.
   *   3. El centro no puede salirse de la vista lejana (no se ve "afuera" de la escena).
   */
  private limitar(caja: Caja): Caja {
    const lejos = this.vistaLejana();
    const proporcion = lejos.ancho / lejos.alto;
    const ancho = Math.max(ANCHO_MINIMO_CAMARA, Math.min(lejos.ancho, caja.ancho));
    const alto = ancho / proporcion;
    // Cuánto se puede mover el centro hacia cada lado antes de salirse.
    const holguraX = (lejos.ancho - ancho) / 2;
    const holguraY = (lejos.alto - alto) / 2;
    const centroLejosX = lejos.x + lejos.ancho / 2;
    const centroLejosY = lejos.y + lejos.alto / 2;
    const centroX = limitarNumero(caja.x + caja.ancho / 2, centroLejosX - holguraX, centroLejosX + holguraX);
    const centroY = limitarNumero(caja.y + caja.alto / 2, centroLejosY - holguraY, centroLejosY + holguraY);
    return { x: centroX - ancho / 2, y: centroY - alto / 2, ancho, alto };
  }

  /**
   * Anima la vista hacia el objetivo. En cada cuadro (unas 60 veces por
   * segundo) avanza el 16 % de lo que falta: al principio va rápido y al
   * final despacio, y eso se siente natural. Cuando falta menos de 0.3, salta al final.
   */
  private animar(): void {
    cancelAnimationFrame(this.cuadroPendiente);
    if (this.sinAnimacion || typeof requestAnimationFrame !== 'function') {
      this.vistaActual.set(this.objetivoActual());
      return;
    }
    const paso = () => {
      const v = this.vistaActual();
      const t = this.objetivoActual();
      if (!v || !t) return;
      const siguiente: Caja = {
        x: v.x + (t.x - v.x) * SUAVIDAD,
        y: v.y + (t.y - v.y) * SUAVIDAD,
        ancho: v.ancho + (t.ancho - v.ancho) * SUAVIDAD,
        alto: v.alto + (t.alto - v.alto) * SUAVIDAD,
      };
      const falta = Math.max(
        Math.abs(t.x - siguiente.x),
        Math.abs(t.y - siguiente.y),
        Math.abs(t.ancho - siguiente.ancho),
        Math.abs(t.alto - siguiente.alto),
      );
      if (falta < 0.3) {
        this.vistaActual.set(t);
        return;
      }
      this.vistaActual.set(siguiente);
      this.cuadroPendiente = requestAnimationFrame(paso);
    };
    this.cuadroPendiente = requestAnimationFrame(paso);
  }

  /** Proporción ancho/alto de la pantalla. */
  private proporcion(): number {
    const { ancho, alto } = this.pantalla();
    return ancho / alto || 1.3;
  }

  /** Proporción ancho/alto de la vista lejana (igual a la de la pantalla). */
  private proporcionLejana(): number {
    const lejos = this.vistaLejana();
    return lejos.ancho / lejos.alto;
  }
}

/**
 * Mueve una caja para que su borde derecho quede en "borde" (si la caja es
 * más ancha que la zona, el sobrante queda todo a la izquierda).
 * @param caja la caja
 * @param borde la x donde debe terminar
 */
function alinearALaDerecha(caja: Caja, borde: number): Caja {
  return { ...caja, x: borde - caja.ancho };
}

/**
 * Deja un número dentro de un rango.
 * @param valor el número
 * @param minimo el menor permitido
 * @param maximo el mayor permitido
 */
function limitarNumero(valor: number, minimo: number, maximo: number): number {
  return Math.max(minimo, Math.min(maximo, valor));
}
