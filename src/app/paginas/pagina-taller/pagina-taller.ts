/**
 * pagina-taller.ts
 * ----------------
 * Página del taller: donde se arma un ramo nuevo (#/taller) o se edita uno
 * que ya existe (#/taller/<id>).
 *
 * La página conecta las piezas: le pasa el ramo del EditorRamoService a los
 * componentes, les hace caso a sus avisos y, al guardar, usa el
 * EstanteriaStore y vuelve a la sala.
 */
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EditorRamoService } from '../../core/servicios/editor-ramo.service';
import { EstanteriaStore } from '../../core/servicios/estanteria.store';
import { Aviso } from '../../ui/atomos/aviso/aviso';
import { TarjetaEnlace } from '../../ui/moleculas/tarjeta-enlace/tarjeta-enlace';
import { BarraTaller } from '../../ui/organismos/barra-taller/barra-taller';
import { EscenarioRamo } from '../../ui/organismos/escenario-ramo/escenario-ramo';
import { PaletaFlores } from '../../ui/organismos/paleta-flores/paleta-flores';
import { PanelOpciones } from '../../ui/organismos/panel-opciones/panel-opciones';
import { PlantillaTaller } from '../../ui/plantillas/plantilla-taller/plantilla-taller';

/** Cuánto dura un aviso en pantalla (milisegundos). */
const DURACION_AVISO = 4200;

/** Página del taller. */
@Component({
  selector: 'app-pagina-taller',
  imports: [PlantillaTaller, BarraTaller, PaletaFlores, EscenarioRamo, TarjetaEnlace, PanelOpciones, Aviso],
  templateUrl: './pagina-taller.html',
  styleUrl: './pagina-taller.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Un editor nuevo cada vez que se abre el taller (no se comparte con nadie).
  providers: [EditorRamoService],
  host: {
    '(document:keydown.escape)': 'barra().pedirCancelar()',
  },
})
export class PaginaTaller implements OnInit {
  /** Estado y acciones del ramo que se arma. */
  protected readonly editor = inject(EditorRamoService);
  /** Los ramos guardados. */
  private readonly estanteria = inject(EstanteriaStore);
  /** Para volver a la sala. */
  private readonly router = inject(Router);

  /**
   * Id del ramo a editar. Angular lo llena solo desde la dirección
   * (#/taller/<id>) gracias a withComponentInputBinding en app.config.ts.
   */
  readonly id = input<string>();

  /** La barra, para que Esc haga lo mismo que el botón Cancelar. */
  protected readonly barra = viewChild.required(BarraTaller);

  /** Error del enlace de la flor elegida ('' si no hay). */
  protected readonly errorEnlace = signal('');
  /** true mientras se guarda. */
  protected readonly guardando = signal(false);
  /** Texto del aviso flotante. */
  protected readonly aviso = signal<string | null>(null);
  /** Temporizador del aviso. */
  private temporizadorAviso = 0;

  /** Al abrir: si viene un id, se busca ese ramo para editarlo; si no, se arma uno nuevo. */
  async ngOnInit(): Promise<void> {
    const id = this.id();
    if (!id) {
      this.editor.iniciar();
      return;
    }
    // Si se abrió el enlace del taller directamente, los ramos aún no están cargados.
    if (this.estanteria.cargando()) await this.estanteria.cargar();
    this.editor.iniciar(this.estanteria.buscar(id));
  }

  /**
   * Agrega una flor; si el ramo está lleno, avisa.
   * @param tipo clave del tipo de flor
   */
  protected agregarFlor(tipo: string): void {
    this.errorEnlace.set('');
    if (!this.editor.agregarFlor(tipo) && this.editor.lleno()) {
      this.mostrarAviso('El ramo ya tiene 100 flores, que es el máximo.');
    }
  }

  /**
   * Elige una flor del ramo (o ninguna).
   * @param indice la flor, o -1
   */
  protected seleccionar(indice: number): void {
    this.errorEnlace.set('');
    this.editor.seleccionar(indice);
  }

  /**
   * Pone el enlace de la flor elegida y muestra el error si no sirve.
   * @param texto lo que se escribió
   */
  protected ponerEnlace(texto: string): void {
    this.errorEnlace.set(this.editor.ponerEnlace(texto) ?? '');
  }

  /** Guarda el ramo en la estantería y vuelve a la sala. */
  protected async guardar(): Promise<void> {
    if (!this.editor.cantidad() || this.guardando()) return;
    this.guardando.set(true);
    const ramo = this.editor.paraGuardar();
    try {
      await this.estanteria.guardar(ramo);
      // La sala, al abrirse, verá este anuncio: se acerca al carrito y el ramo "llega".
      this.estanteria.anunciarLlegada(ramo.id);
      await this.router.navigate(['/']);
    } catch {
      this.guardando.set(false);
      this.mostrarAviso('No se pudo guardar el ramo. Puede que el navegador no tenga espacio.');
    }
  }

  /** Sale sin guardar. */
  protected salir(): void {
    this.router.navigate(['/']);
  }

  /**
   * Muestra un aviso abajo por unos segundos.
   * @param mensaje el texto
   */
  private mostrarAviso(mensaje: string): void {
    this.aviso.set(mensaje);
    clearTimeout(this.temporizadorAviso);
    this.temporizadorAviso = window.setTimeout(() => this.aviso.set(null), DURACION_AVISO);
  }
}
