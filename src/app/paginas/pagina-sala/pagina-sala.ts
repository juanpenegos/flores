/**
 * pagina-sala.ts
 * --------------
 * Página principal: la calle con el carrito de flores.
 *
 * Las páginas son las únicas que hablan con los datos. Esta usa el
 * EstanteriaStore (que por debajo usa los puertos de guardado) y reparte
 * los ramos a los componentes. También decide qué panel está abierto.
 */
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Ramo } from '../../core/modelos/ramo';
import { ArchivoRamosService } from '../../core/servicios/archivo-ramos.service';
import { CompartirRamoService } from '../../core/servicios/compartir-ramo.service';
import { MenuRamos } from '../../ui/moleculas/menu-ramos/menu-ramos';
import { cantidadCarritos } from '../../core/catalogos/escena';
import { RAMOS_POR_CARRITO } from '../../core/catalogos/puestos-carrito';
import { CamaraService } from '../../core/servicios/camara.service';
import { EstanteriaStore } from '../../core/servicios/estanteria.store';
import { Aviso } from '../../ui/atomos/aviso/aviso';
import { Contador } from '../../ui/moleculas/contador/contador';
import { BarraControles } from '../../ui/organismos/barra-controles/barra-controles';
import { EscenaSala } from '../../ui/organismos/escena-sala/escena-sala';
import { Mariposas } from '../../ui/organismos/mariposas/mariposas';
import { VisorRamo } from '../../ui/organismos/visor-ramo/visor-ramo';
import { PlantillaSala } from '../../ui/plantillas/plantilla-sala/plantilla-sala';

/** Cuánto dura un aviso en pantalla (milisegundos). */
const DURACION_AVISO = 4200;

/** Página de la sala. */
@Component({
  selector: 'app-pagina-sala',
  imports: [PlantillaSala, EscenaSala, Contador, BarraControles, VisorRamo, Aviso, Mariposas, MenuRamos],
  templateUrl: './pagina-sala.html',
  styleUrl: './pagina-sala.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'alPresionarEsc()',
  },
})
export class PaginaSala implements OnInit {
  /** Los ramos guardados. */
  protected readonly estanteria = inject(EstanteriaStore);
  /** La cámara, para saber si está acercada y para la tecla Esc. */
  protected readonly camara = inject(CamaraService);
  /** Para ir al taller. */
  private readonly router = inject(Router);
  /** Compartir un ramo por enlace. */
  private readonly compartir = inject(CompartirRamoService);
  /** Descargar y cargar archivos de ramos. */
  private readonly archivo = inject(ArchivoRamosService);

  /** true si el enlace del ramo abierto quedó muy largo (el visor ofrece el archivo). */
  protected readonly enlaceLargo = signal(false);

  /** Id del ramo recién guardado (se anima su llegada al carrito), o null. */
  protected readonly idNuevo = signal<string | null>(null);

  /** Cuántos carritos hay (lo necesitan las mariposas). */
  protected readonly carritos = computed(() => cantidadCarritos(this.estanteria.ramos().length));

  /** Id del ramo abierto en el visor, o null si el visor está cerrado. */
  private readonly idVisto = signal<string | null>(null);
  /** El ramo abierto en el visor (se busca en la lista por su id). */
  protected readonly ramoVisto = computed(() => {
    const id = this.idVisto();
    return id ? (this.estanteria.ramos().find((r) => r.id === id) ?? null) : null;
  });

  /** Texto del aviso flotante, o null si no hay. */
  protected readonly aviso = signal<string | null>(null);
  /** Temporizador que esconde el aviso. */
  private temporizadorAviso = 0;

  /**
   * Al abrir la página se leen los ramos guardados. Si se viene de guardar
   * un ramo en el taller, la cámara va a su carrito y el ramo "llega".
   */
  async ngOnInit(): Promise<void> {
    await this.estanteria.cargar();
    const id = this.estanteria.tomarLlegada();
    if (!id) return;
    const posicion = this.estanteria.ramos().findIndex((r) => r.id === id);
    if (posicion < 0) return;
    this.idNuevo.set(id);
    this.camara.irACarrito(Math.floor(posicion / RAMOS_POR_CARRITO));
    this.mostrarAviso('Tu ramo ya está en la estantería.');
  }

  /**
   * Abre el visor de un ramo.
   * @param id el id del ramo tocado
   */
  protected verRamo(id: string): void {
    this.enlaceLargo.set(false);
    this.idVisto.set(id);
  }

  /** Cierra el visor. */
  protected cerrarVisor(): void {
    this.idVisto.set(null);
    this.enlaceLargo.set(false);
  }

  /**
   * "Compartir este ramo": abre el menú de compartir del celular o copia el
   * enlace, y cuenta qué pasó con un aviso.
   * @param ramo el ramo abierto
   */
  protected async compartirRamo(ramo: Ramo): Promise<void> {
    const resultado = await this.compartir.compartir(ramo);
    if (resultado === 'copiado') this.mostrarAviso('Enlace copiado. Pégalo en un mensaje para mandar el ramo.');
    if (resultado === 'error') this.mostrarAviso('No se pudo copiar el enlace.');
    if (resultado === 'muy-largo') this.enlaceLargo.set(true);
  }

  /**
   * Descarga un solo ramo como archivo (cuando su enlace es muy largo).
   * @param ramo el ramo abierto
   */
  protected descargarRamo(ramo: Ramo): void {
    this.archivo.descargar([ramo], `ramo-${nombreDeArchivo(ramo.nombre)}.json`);
  }

  /** Menú "Mis ramos" → "Descargar mis ramos". */
  protected descargarTodos(): void {
    if (this.estanteria.ramos().length === 0) {
      this.mostrarAviso('Todavía no hay ramos para descargar.');
      return;
    }
    this.archivo.descargar();
  }

  /**
   * Menú "Mis ramos" → "Cargar ramos": suma los ramos del archivo.
   * @param archivo el archivo elegido
   */
  protected async cargarArchivo(archivo: File): Promise<void> {
    try {
      const r = await this.archivo.cargar(archivo);
      if (!r.valido) {
        this.mostrarAviso('Ese archivo no tiene ramos. Elige uno descargado desde "Mis ramos".');
      } else if (r.agregados === 0) {
        this.mostrarAviso('Esos ramos ya estaban en tu carrito.');
      } else {
        this.mostrarAviso(r.agregados === 1 ? 'Se agregó 1 ramo al carrito.' : `Se agregaron ${r.agregados} ramos al carrito.`);
      }
    } catch {
      this.mostrarAviso('No se pudieron guardar los ramos del archivo.');
    }
  }

  /** Borra el ramo abierto en el visor (ya confirmado). */
  protected async borrarRamo(): Promise<void> {
    const id = this.idVisto();
    if (!id) return;
    try {
      await this.estanteria.borrar(id);
      this.cerrarVisor();
      this.mostrarAviso('Ramo quitado de la estantería.');
    } catch {
      this.mostrarAviso('No se pudo borrar el ramo.');
    }
  }

  /** Tecla Esc: primero cierra el visor; si no hay nada abierto, la cámara vuelve al inicio. */
  protected alPresionarEsc(): void {
    if (this.idVisto()) {
      this.cerrarVisor();
      return;
    }
    this.camara.volverAlInicio();
  }

  /** Botón "Armar un ramo" o el "+": abre el taller con un ramo nuevo. */
  protected armarRamo(): void {
    this.router.navigate(['/taller']);
  }

  /** Botón "Editar ramo" del visor: abre el taller con este ramo. */
  protected editarRamo(): void {
    const id = this.idVisto();
    if (id) this.router.navigate(['/taller', id]);
  }

  /**
   * Muestra un aviso abajo por unos segundos.
   * @param mensaje el texto del aviso
   */
  private mostrarAviso(mensaje: string): void {
    this.aviso.set(mensaje);
    clearTimeout(this.temporizadorAviso);
    this.temporizadorAviso = window.setTimeout(() => this.aviso.set(null), DURACION_AVISO);
  }
}

/**
 * Convierte el nombre de un ramo en un nombre de archivo sencillo:
 * "Para Luisa ♥" → "para-luisa".
 * @param nombre el nombre del ramo
 */
function nombreDeArchivo(nombre: string): string {
  const limpio = nombre
    .normalize('NFD') // separa las tildes de las letras…
    .replace(/[\u0300-\u036f]/g, '') // …y las quita
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return limpio || 'ramo';
}
