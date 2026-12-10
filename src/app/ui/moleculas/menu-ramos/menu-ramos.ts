/**
 * menu-ramos.ts
 * -------------
 * Molécula: el menú pequeño "Mis ramos" de la esquina de la sala, con papel
 * de cuaderno. Tiene "Descargar mis ramos" y "Cargar ramos". No sabe guardar
 * ni leer archivos: solo avisa a la página con outputs.
 */
import { ChangeDetectionStrategy, Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { Boton } from '../../atomos/boton/boton';

/** Menú de descargar y cargar ramos. */
@Component({
  selector: 'app-menu-ramos',
  imports: [Boton],
  templateUrl: './menu-ramos.html',
  styleUrl: './menu-ramos.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Un clic en cualquier otra parte de la página cierra el menú.
    '(document:click)': 'alHacerClicAfuera($event)',
    '(keydown.escape)': 'abierto.set(false)',
  },
})
export class MenuRamos {
  /** Avisa que se quiere descargar todos los ramos. */
  readonly descargar = output<void>();
  /** Avisa el archivo que se eligió para cargar. */
  readonly cargar = output<File>();

  /** true si el menú está desplegado. */
  protected readonly abierto = signal(false);

  /** El <input type="file"> escondido; el botón "Cargar ramos" lo "toca". */
  private readonly selector = viewChild.required<ElementRef<HTMLInputElement>>('selector');
  /** El propio componente, para saber si un clic fue adentro o afuera. */
  private readonly anfitrion = inject<ElementRef<HTMLElement>>(ElementRef);

  /** "Descargar mis ramos". */
  protected alDescargar(): void {
    this.abierto.set(false);
    this.descargar.emit();
  }

  /** "Cargar ramos": abre la ventana para elegir un archivo. */
  protected alCargar(): void {
    this.abierto.set(false);
    this.selector().nativeElement.click();
  }

  /**
   * Se eligió un archivo.
   * @param evento el cambio del input
   */
  protected alElegir(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (archivo) this.cargar.emit(archivo);
    input.value = ''; // así se puede volver a elegir el mismo archivo
  }

  /**
   * Cierra el menú si se hizo clic fuera de él.
   * @param evento el clic
   */
  protected alHacerClicAfuera(evento: Event): void {
    if (this.abierto() && !this.anfitrion.nativeElement.contains(evento.target as Node)) this.abierto.set(false);
  }
}
