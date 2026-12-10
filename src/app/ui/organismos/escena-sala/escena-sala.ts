/**
 * escena-sala.ts
 * --------------
 * Organismo: la escena de la sala, un <svg> a pantalla completa con la pared,
 * el piso, el andén, el mural, los cipreses, los faroles, los carritos, el
 * hidrante y la mesa.
 *
 * Además recibe los gestos para mover la cámara:
 *   - rueda del mouse o trackpad → zoom hacia el cursor;
 *   - arrastrar con un dedo o el mouse → mover la vista;
 *   - pellizcar con dos dedos → zoom (celular);
 *   - clic en un carrito estando lejos → acercarse a ese carrito;
 *   - clic en un ramo o en el "+" estando cerca → avisa a la página (outputs).
 *   - Enter o espacio sobre un ramo o el "+" enfocado con el teclado → igual que el clic.
 * Las cuentas las hace CamaraService; aquí solo se traducen los eventos.
 */
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import {
  ANCHO_CARRITO,
  X_PRIMER_CARRITO,
  Y_ANDEN,
  Y_PISO,
  anchoEscena,
  cantidadCarritos,
  xCarrito,
} from '../../../core/catalogos/escena';
import { Ramo } from '../../../core/modelos/ramo';
import { CamaraService } from '../../../core/servicios/camara.service';
import { Carrito } from '../carrito/carrito';
import { Perros } from '../perros/perros';
import { Farol } from '../farol/farol';

/** Datos para dibujar un ciprés (calculados una vez). */
interface DatosCipres {
  /** Imagen: cipres-0.webp o cipres-1.webp. */
  imagen: string;
  /** Centro horizontal. */
  centroX: number;
  /** Ancho de la imagen. */
  ancho: number;
  /** Alto de la imagen. */
  alto: number;
}

/** Cuántos píxeles hay que mover el dedo antes de que cuente como arrastre y no como clic. */
const UMBRAL_ARRASTRE = 6;
/** Pie de los cipreses. */
const Y_PIE_CIPRES = Y_PISO + 62;

/** La escena de la sala. */
@Component({
  selector: 'app-escena-sala',
  imports: [Carrito, Farol, Perros],
  templateUrl: './escena-sala.html',
  styleUrl: './escena-sala.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EscenaSala {
  /** Cámara compartida (servicio de presentación). */
  protected readonly camara = inject(CamaraService);

  /** Todos los ramos guardados; de su cantidad depende cuántos carritos se dibujan. */
  readonly ramos = input.required<readonly Ramo[]>();

  /** Id del ramo recién guardado, para animar su llegada. */
  readonly idNuevo = input<string | null>(null);

  /** Avisa que se tocó un ramo (con su id) para abrir el visor. */
  readonly verRamo = output<string>();
  /** Avisa que se tocó el "+" para armar un ramo nuevo. */
  readonly nuevoRamo = output<void>();

  /** El elemento <svg>, para convertir coordenadas de pantalla a coordenadas de la escena. */
  private readonly lienzo = viewChild.required<ElementRef<SVGSVGElement>>('lienzo');

  /** Cuántos carritos hay. */
  protected readonly carritos = computed(() => cantidadCarritos(this.ramos().length));
  /** Lista [0, 1, 2…] para recorrer los carritos con @for. */
  protected readonly indicesCarritos = computed(() => Array.from({ length: this.carritos() }, (_, i) => i));
  /** Ancho total de la escena. */
  protected readonly ancho = computed(() => anchoEscena(this.carritos()));

  /**
   * Los fondos (pared, piso, andén…) son rectángulos enormes que empiezan
   * 4000 unidades a la izquierda y terminan 4000 a la derecha, para que
   * nunca se vea un borde aunque la pantalla sea muy ancha.
   */
  protected readonly fondoX = -4000;
  protected readonly fondoAncho = computed(() => this.ancho() + 8000);

  /** Alturas que usa la plantilla. */
  protected readonly yPiso = Y_PISO;
  protected readonly yAnden = Y_ANDEN;

  /**
   * La foto de la pared (1920 × 538) se agranda a 1040 de alto y se repite;
   * este es su ancho una vez agrandada, conservando la proporción.
   */
  protected readonly anchoPared = (1920 * 1040) / 538;

  /** La esquina de azulejos va al final de la escena, volteada como en un espejo. */
  protected readonly esquinaX = computed(() => this.ancho() + 12 - 319);
  protected readonly esquinaVolteo = computed(() => `translate(${2 * this.ancho() + 24 - 319} 0) scale(-1 1)`);

  /** El mural de El beso: 270 de ancho, con la proporción de la imagen (600 × 1066). */
  protected readonly mural = {
    x: X_PRIMER_CARRITO + 1280 - 135,
    y: 185,
    ancho: 270,
    alto: (270 * 1066) / 600,
  };

  /** Un ciprés a la izquierda del primer carrito y uno a la derecha de cada carrito. */
  protected readonly cipreses = computed<DatosCipres[]>(() => [
    crearCipres(X_PRIMER_CARRITO - 95, 0),
    ...this.indicesCarritos().map((u) => crearCipres(xCarrito(u) + ANCHO_CARRITO + 110, 1)),
  ]);
  protected readonly yPieCipres = Y_PIE_CIPRES;

  /** El hidrante, al borde del piso junto al bordillo (imagen 379 × 791). */
  protected readonly hidrante = {
    centroX: X_PRIMER_CARRITO - 40,
    pie: Y_ANDEN - 10,
    alto: 225,
    ancho: (225 * 379) / 791,
  };

  /** La mesa con sillas va después del último carrito (imagen 419 × 283 al 90 %). */
  protected readonly mesa = computed(() => {
    const ancho = 419 * 0.9;
    const alto = 283 * 0.9;
    return { x: xCarrito(this.carritos()) - 40, pie: Y_PISO + 95, ancho, alto };
  });

  /* ---------- estado de los gestos ---------- */

  /** Dedos (o mouse) que están tocando la pantalla ahora, por su id. */
  private readonly punteros = new Map<number, { x: number; y: number }>();
  /** Última posición del arrastre, o null si no se está arrastrando. */
  private arrastre: { x: number; y: number } | null = null;
  /** true si el gesto actual ya se movió (entonces el clic del final no cuenta). */
  private seMovio = false;
  /** Distancia entre los dos dedos en el pellizco anterior (0 si no hay pellizco). */
  private distanciaPellizco = 0;

  constructor() {
    // Cada vez que cambia el ancho de la escena (aparece un carrito), se le avisa a la cámara.
    // OJO: un effect se vuelve a ejecutar cuando cambia CUALQUIER signal que lea.
    // ajustarEscena lee y cambia el objetivo de la cámara; si no se usa
    // untracked, el effect se dispararía a sí mismo para siempre (la página se congela).
    effect(() => {
      const ancho = this.ancho();
      untracked(() => this.camara.ajustarEscena(ancho));
    });

    // Después del primer dibujo ya existe el <svg>: se mide y se vigila su tamaño.
    const destruir = inject(DestroyRef);
    afterNextRender(() => {
      const svg = this.lienzo().nativeElement;
      // ResizeObserver avisa cada vez que el <svg> cambia de tamaño (ventana, girar el celular).
      const observador = new ResizeObserver(() => this.camara.ajustarPantalla(svg.clientWidth, svg.clientHeight));
      observador.observe(svg);
      destruir.onDestroy(() => observador.disconnect());
    });
  }

  /**
   * Rueda del mouse: zoom hacia donde está el cursor.
   * @param evento el evento de la rueda
   */
  protected alGirarRueda(evento: WheelEvent): void {
    // preventDefault evita que el navegador haga su propio zoom o desplazamiento.
    evento.preventDefault();
    const punto = this.aEscena(evento.clientX, evento.clientY);
    // deltaMode 1 = la rueda cuenta en "líneas" (Firefox); se pasa a píxeles aproximados.
    const delta = evento.deltaMode === 1 ? evento.deltaY * 30 : evento.deltaY;
    // Con ctrlKey (pellizco en el trackpad) los números son más pequeños, así que se multiplica más.
    // Math.exp convierte el movimiento en un factor: delta positivo → mayor que 1 → aleja.
    const factor = Math.exp(delta * (evento.ctrlKey ? 0.01 : 0.0016));
    this.camara.zoomEn(punto.x, punto.y, factor);
  }

  /**
   * Un dedo o el mouse empieza a tocar.
   * @param evento el evento del puntero
   */
  protected alPresionar(evento: PointerEvent): void {
    this.punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
    this.seMovio = false;
    if (this.punteros.size === 1) {
      this.arrastre = { x: evento.clientX, y: evento.clientY };
    } else {
      // Con el segundo dedo empieza un pellizco: se guarda la distancia entre ellos.
      const [a, b] = [...this.punteros.values()];
      this.distanciaPellizco = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }

  /**
   * Un dedo o el mouse se mueve.
   * @param evento el evento del puntero
   */
  protected alMover(evento: PointerEvent): void {
    if (!this.punteros.has(evento.pointerId)) return;
    this.punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });

    // --- Pellizco con dos dedos ---
    if (this.punteros.size >= 2) {
      const [a, b] = [...this.punteros.values()];
      const distancia = Math.hypot(a.x - b.x, a.y - b.y);
      if (this.distanciaPellizco) {
        // Zoom alrededor del punto medio entre los dedos. Si los dedos se
        // abren (distancia crece), el factor es menor que 1 y la vista se acerca.
        const medio = this.aEscena((a.x + b.x) / 2, (a.y + b.y) / 2);
        this.camara.zoomEn(medio.x, medio.y, this.distanciaPellizco / distancia);
      }
      this.distanciaPellizco = distancia;
      this.seMovio = true;
      return;
    }

    // --- Arrastre con un dedo o el mouse ---
    if (!this.arrastre) return;
    const dx = evento.clientX - this.arrastre.x;
    const dy = evento.clientY - this.arrastre.y;
    // Un temblorcito de menos de 6 px no cuenta: así un clic no se confunde con arrastre.
    if (!this.seMovio && Math.hypot(dx, dy) < UMBRAL_ARRASTRE) return;
    if (!this.seMovio) {
      this.seMovio = true;
      // "Capturar" el puntero: seguimos recibiendo sus movimientos aunque salga del <svg>.
      try {
        this.lienzo().nativeElement.setPointerCapture(evento.pointerId);
      } catch {
        // Algunos navegadores no lo permiten en ciertos casos; no es grave.
      }
    }
    this.camara.mover(dx, dy);
    this.arrastre = { x: evento.clientX, y: evento.clientY };
  }

  /**
   * Un dedo se levanta o el gesto se cancela.
   * @param evento el evento del puntero
   */
  protected alSoltar(evento: PointerEvent): void {
    this.punteros.delete(evento.pointerId);
    if (this.punteros.size < 2) this.distanciaPellizco = 0;
    if (this.punteros.size === 0) {
      this.arrastre = null;
    } else {
      // Si queda un dedo, el arrastre sigue desde donde está ese dedo.
      const [queda] = [...this.punteros.values()];
      this.arrastre = { ...queda };
    }
  }

  /**
   * Clic en la escena. Si fue el final de un arrastre, no hace nada.
   *   - Desde lejos: si el clic fue en un carrito, la cámara se acerca a él
   *     (así no se abre un ramo diminuto por accidente).
   *   - De cerca: si fue en un ramo se abre el visor; si fue en el "+", el taller.
   * @param evento el evento del clic
   */
  protected alHacerClic(evento: MouseEvent): void {
    if (this.seMovio) {
      this.seMovio = false;
      return;
    }
    if (!this.camara.acercada()) {
      const indice = indiceCarrito(evento.target);
      if (indice !== null) this.camara.irACarrito(indice);
      return;
    }
    this.activar(evento.target);
  }

  /**
   * Enter o espacio sobre un ramo o el "+" enfocado con el teclado.
   * Con el teclado se abre directo, aunque la cámara esté lejos.
   * @param evento el evento del teclado
   */
  protected alPresionarTecla(evento: KeyboardEvent): void {
    if (evento.key !== 'Enter' && evento.key !== ' ') return;
    if (this.activar(evento.target)) evento.preventDefault();
  }

  /**
   * Si el elemento está dentro de un ramo o del "+", avisa a la página.
   * @param objetivo el elemento tocado
   * @returns true si encontró algo que activar
   */
  private activar(objetivo: EventTarget | null): boolean {
    if (!(objetivo instanceof Element)) return false;
    // closest busca hacia arriba, desde el elemento tocado, el primero con ese atributo.
    const ramo = objetivo.closest('[data-ramo]');
    if (ramo) {
      this.verRamo.emit(ramo.getAttribute('data-ramo')!);
      return true;
    }
    if (objetivo.closest('[data-nuevo]')) {
      this.nuevoRamo.emit();
      return true;
    }
    return false;
  }

  /**
   * Convierte un punto de la pantalla (píxeles) a coordenadas de la escena.
   * getScreenCTM() da la "matriz" que lleva de la escena a la pantalla;
   * su inversa hace el camino contrario.
   * @param x píxeles desde la izquierda de la ventana
   * @param y píxeles desde arriba de la ventana
   */
  private aEscena(x: number, y: number): DOMPoint {
    const matriz = this.lienzo().nativeElement.getScreenCTM();
    return matriz ? new DOMPoint(x, y).matrixTransform(matriz.inverse()) : new DOMPoint(x, y);
  }
}

/**
 * Calcula el tamaño de un ciprés. Hay dos imágenes de distinta proporción
 * (163 × 604 y 163 × 623); las dos se dibujan de 430 de alto aprox.
 * @param centroX dónde va
 * @param variante 0 o 1, cuál de las dos imágenes
 */
function crearCipres(centroX: number, variante: 0 | 1): DatosCipres {
  const altoImagen = variante ? 623 : 604;
  const alto = 430 * (variante ? 623 / 604 : 1);
  return { imagen: `img/cipres-${variante}.webp`, centroX, alto, ancho: (alto * 163) / altoImagen };
}

/**
 * Busca, desde el elemento tocado hacia arriba, si está dentro de un carrito
 * y devuelve su número.
 * @param objetivo el elemento donde ocurrió el evento
 */
function indiceCarrito(objetivo: EventTarget | null): number | null {
  if (!(objetivo instanceof Element)) return null;
  const carrito = objetivo.closest('[data-carrito]');
  return carrito ? Number(carrito.getAttribute('data-carrito')) : null;
}
