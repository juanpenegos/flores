/**
 * editor-ramo.service.ts
 * ----------------------
 * El "cerebro" del taller: guarda el ramo que se está armando y sabe hacer
 * todo lo que se puede hacer con él (agregar flores, deshacer, reacomodar,
 * poner enlaces…). Los componentes del taller solo muestran y avisan.
 *
 * No es un servicio global: la página del taller lo pide en sus "providers",
 * así cada vez que se abre el taller empieza uno nuevo y limpio.
 *
 * Regla importante con signals: nunca se cambia el ramo "por dentro"; se crea
 * un ramo NUEVO con el cambio. Si se cambiara por dentro, la signal no se
 * daría cuenta (sigue siendo el mismo objeto) y la pantalla no se actualizaría.
 */
import { Injectable, computed, signal } from '@angular/core';
import { CINTAS } from '../catalogos/cintas';
import { ENVOLTURA_POR_DEFECTO } from '../catalogos/envolturas';
import { LIMITES, NOMBRE_POR_DEFECTO } from '../catalogos/limites';
import { MAPA_TIPOS_FLOR } from '../catalogos/tipos-flor';
import { ClaveEnvoltura } from '../modelos/envoltura';
import { Flor } from '../modelos/flor';
import { Ramo } from '../modelos/ramo';
import { generarId, nuevaSemilla } from './azar';

/** Lo que se guarda en el historial para poder deshacer. */
interface Instantanea {
  flores: Flor[];
  envoltura: ClaveEnvoltura;
  cinta: number;
  semilla: number;
}

/** Cuántos pasos se pueden deshacer como máximo. */
const MAXIMO_HISTORIAL = 80;

/** Mensaje cuando el enlace no sirve. */
export const ERROR_ENLACE = 'Ese enlace no parece válido. Pégalo completo, por ejemplo https://open.spotify.com/…';

/**
 * Arregla un enlace escrito a mano, igual que el prototipo:
 *   - "open.spotify.com/x" → se le pone "https://" adelante;
 *   - "http://…" → se cambia a "https://…" (más seguro);
 *   - tiene que tener un dominio con punto (ejemplo.com).
 * @param texto lo que escribió la persona
 * @returns el enlace arreglado, o null si no sirve
 */
export function normalizarEnlace(texto: string): string | null {
  let valor = texto.trim();
  // Si no empieza con "algo://", se asume que faltó el https://.
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(valor)) valor = 'https://' + valor;
  valor = valor.replace(/^http:\/\//i, 'https://');
  try {
    const url = new URL(valor);
    if (url.protocol !== 'https:' || !url.hostname.includes('.')) return null;
    return url.href.slice(0, LIMITES.enlace);
  } catch {
    return null;
  }
}

/** Ramo vacío para empezar uno nuevo (lo firma Luisa por defecto, como en el prototipo). */
function ramoNuevo(): Ramo {
  return {
    id: '',
    nombre: '',
    nota: '',
    autor: 'Luisa',
    envoltura: ENVOLTURA_POR_DEFECTO,
    cinta: 0,
    semilla: nuevaSemilla(),
    creado: 0,
    editado: 0,
    flores: [],
  };
}

/** Estado y acciones del taller. */
@Injectable()
export class EditorRamoService {
  /** El ramo que se está armando. */
  private readonly borrador = signal<Ramo>(ramoNuevo());
  /** Pasos anteriores, para deshacer (el último es el más reciente). */
  private readonly historial = signal<Instantanea[]>([]);
  /** Flor elegida (-1 = ninguna). */
  private readonly indiceSeleccionado = signal(-1);
  /** Color elegido en la paleta para cada tipo de flor, por ejemplo { rosa: 2 }. */
  private readonly coloresPaleta = signal<Record<string, number>>({});

  /** El ramo que se está armando (solo lectura). */
  readonly ramo = this.borrador.asReadonly();
  /** Índice de la flor elegida (solo lectura). */
  readonly seleccionada = this.indiceSeleccionado.asReadonly();
  /** Color elegido en la paleta para cada tipo (solo lectura). */
  readonly coloresElegidos = this.coloresPaleta.asReadonly();

  /** true si se está editando un ramo que ya existía. */
  readonly editando = computed(() => this.borrador().id !== '');
  /** Cuántas flores tiene el ramo. */
  readonly cantidad = computed(() => this.borrador().flores.length);
  /** true si ya tiene 100 flores. */
  readonly lleno = computed(() => this.cantidad() >= LIMITES.flores);
  /** true si hay algo que deshacer. */
  readonly puedeDeshacer = computed(() => this.historial().length > 0);
  /** La flor elegida, o null. */
  readonly florSeleccionada = computed(() => this.borrador().flores[this.indiceSeleccionado()] ?? null);

  /**
   * Empieza a trabajar: con un ramo vacío o con una copia de uno existente.
   * Se trabaja sobre una copia para que, si se cancela, el original no cambie.
   * @param ramo el ramo a editar; si no se pasa, se arma uno nuevo
   */
  iniciar(ramo?: Ramo): void {
    this.borrador.set(ramo ? structuredClone(ramo) : ramoNuevo());
    this.historial.set([]);
    this.indiceSeleccionado.set(-1);
  }

  /**
   * Elige el color con que se agregará un tipo de flor desde la paleta.
   * @param tipo clave del tipo
   * @param color índice del color
   */
  elegirColorPaleta(tipo: string, color: number): void {
    this.coloresPaleta.update((c) => ({ ...c, [tipo]: color }));
  }

  /**
   * Agrega una flor del tipo indicado (con el color elegido en la paleta)
   * y la deja seleccionada.
   * @param tipo clave del tipo
   * @returns false si no se pudo porque el ramo ya tiene 100 flores
   */
  agregarFlor(tipo: string): boolean {
    if (this.lleno() || !MAPA_TIPOS_FLOR.has(tipo)) return false;
    this.guardarPaso();
    const flor: Flor = { t: tipo, c: this.coloresPaleta()[tipo] ?? 0 };
    this.cambiar((r) => ({ ...r, flores: [...r.flores, flor] }));
    this.indiceSeleccionado.set(this.cantidad() - 1);
    return true;
  }

  /**
   * Elige una flor del ramo (o ninguna con -1).
   * @param indice posición de la flor
   */
  seleccionar(indice: number): void {
    this.indiceSeleccionado.set(indice >= 0 && indice < this.cantidad() ? indice : -1);
  }

  /** Quita la flor elegida. */
  quitarSeleccionada(): void {
    const i = this.indiceSeleccionado();
    if (i < 0) return;
    this.guardarPaso();
    this.cambiar((r) => ({ ...r, flores: r.flores.filter((_, j) => j !== i) }));
    this.indiceSeleccionado.set(-1);
  }

  /**
   * Cambia el color de la flor elegida.
   * @param color índice del color nuevo
   */
  cambiarColorSeleccionada(color: number): void {
    const i = this.indiceSeleccionado();
    if (i < 0 || this.borrador().flores[i].c === color) return;
    this.guardarPaso();
    this.cambiarFlor(i, (f) => ({ ...f, c: color }));
  }

  /**
   * Pone (o quita, si el texto está vacío) el enlace de la flor elegida.
   * @param texto lo que se escribió
   * @returns un mensaje de error si el enlace no sirve; null si todo bien
   */
  ponerEnlace(texto: string): string | null {
    const i = this.indiceSeleccionado();
    if (i < 0) return null;
    if (!texto.trim()) {
      this.cambiarFlor(i, ({ u: _quitado, ...resto }) => resto);
      return null;
    }
    const enlace = normalizarEnlace(texto);
    if (!enlace) return ERROR_ENLACE;
    this.cambiarFlor(i, (f) => ({ ...f, u: enlace }));
    return null;
  }

  /**
   * Pone el "qué es" de la flor elegida (vacío = se quita).
   * @param texto el texto, máximo 60 caracteres
   */
  ponerQueEs(texto: string): void {
    const i = this.indiceSeleccionado();
    if (i < 0) return;
    const valor = texto.slice(0, LIMITES.queEs);
    this.cambiarFlor(i, ({ ti: _quitado, ...resto }) => (valor ? { ...resto, ti: valor } : resto));
  }

  /**
   * Deja una flor en una posición puesta a mano (al terminar de arrastrarla).
   * @param indice qué flor
   * @param x posición nueva
   * @param y posición nueva
   */
  moverFlor(indice: number, x: number, y: number): void {
    if (indice < 0 || indice >= this.cantidad()) return;
    this.guardarPaso();
    // Se redondea a un decimal para no guardar números larguísimos.
    const redondear = (v: number) => Math.round(v * 10) / 10;
    this.cambiarFlor(indice, (f) => ({ ...f, x: redondear(x), y: redondear(y) }));
    this.indiceSeleccionado.set(indice);
  }

  /**
   * Cambia la envoltura.
   * @param clave la envoltura nueva
   */
  elegirEnvoltura(clave: ClaveEnvoltura): void {
    if (this.borrador().envoltura === clave) return;
    this.guardarPaso();
    this.cambiar((r) => ({ ...r, envoltura: clave }));
  }

  /**
   * Cambia la cinta.
   * @param indice índice en el catálogo de cintas
   */
  elegirCinta(indice: number): void {
    if (this.borrador().cinta === indice || !CINTAS[indice]) return;
    this.guardarPaso();
    this.cambiar((r) => ({ ...r, cinta: indice }));
  }

  /** Reacomoda: olvida las posiciones a mano y saca una semilla nueva (otro acomodo). */
  reacomodar(): void {
    if (!this.cantidad()) return;
    this.guardarPaso();
    this.cambiar((r) => ({ ...r, semilla: nuevaSemilla(), flores: r.flores.map(({ x: _x, y: _y, ...f }) => f) }));
  }

  /** Quita todas las flores. */
  vaciar(): void {
    if (!this.cantidad()) return;
    this.guardarPaso();
    this.cambiar((r) => ({ ...r, flores: [] }));
    this.indiceSeleccionado.set(-1);
  }

  /** Vuelve al paso anterior. */
  deshacer(): void {
    const pasos = this.historial();
    if (!pasos.length) return;
    const anterior = pasos[pasos.length - 1];
    this.historial.set(pasos.slice(0, -1));
    this.cambiar((r) => ({ ...r, ...anterior }));
    this.indiceSeleccionado.set(-1);
  }

  /**
   * Cambia un texto de la tarjeta.
   * @param campo cuál: nombre, nota o autor
   * @param valor el texto nuevo
   */
  cambiarTexto(campo: 'nombre' | 'nota' | 'autor', valor: string): void {
    this.cambiar((r) => ({ ...r, [campo]: valor.slice(0, LIMITES[campo]) }));
  }

  /**
   * Arma el ramo final para guardar: limpia los textos, le pone id si es
   * nuevo y las fechas.
   * @param ahora la fecha actual (se puede pasar otra en las pruebas)
   */
  paraGuardar(ahora = Date.now()): Ramo {
    const r = this.borrador();
    return {
      ...structuredClone(r),
      id: r.id || generarId(),
      nombre: r.nombre.trim().slice(0, LIMITES.nombre) || NOMBRE_POR_DEFECTO,
      nota: r.nota.trim().slice(0, LIMITES.nota),
      autor: r.autor.trim().slice(0, LIMITES.autor),
      creado: r.creado || ahora,
      editado: ahora,
    };
  }

  /* ---------- ayudantes privados ---------- */

  /** Guarda el estado actual en el historial, antes de un cambio que se pueda deshacer. */
  private guardarPaso(): void {
    const r = this.borrador();
    const paso: Instantanea = { flores: structuredClone(r.flores), envoltura: r.envoltura, cinta: r.cinta, semilla: r.semilla };
    // Si se pasa de 80 pasos, se olvida el más viejo.
    this.historial.update((h) => [...h, paso].slice(-MAXIMO_HISTORIAL));
  }

  /**
   * Reemplaza el borrador por una versión nueva.
   * @param cambio función que recibe el ramo y devuelve el ramo cambiado
   */
  private cambiar(cambio: (r: Ramo) => Ramo): void {
    this.borrador.update(cambio);
  }

  /**
   * Reemplaza una flor por una versión nueva.
   * @param indice qué flor
   * @param cambio función que recibe la flor y devuelve la flor cambiada
   */
  private cambiarFlor(indice: number, cambio: (f: Flor) => Flor): void {
    this.cambiar((r) => ({ ...r, flores: r.flores.map((f, j) => (j === indice ? cambio(f) : f)) }));
  }
}
