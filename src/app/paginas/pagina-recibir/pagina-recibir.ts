/**
 * pagina-recibir.ts
 * -----------------
 * Página que se abre con un enlace compartido (#/recibir?r=<ramo comprimido>).
 * Lee el ramo del enlace, lo valida y lo muestra en el visor con los botones
 * "Guardar en mi carrito" y "No, gracias". Si el enlace está dañado, lo dice.
 */
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CompartirRamoService } from '../../core/servicios/compartir-ramo.service';
import { EstanteriaStore } from '../../core/servicios/estanteria.store';
import { Aviso } from '../../ui/atomos/aviso/aviso';
import { Boton } from '../../ui/atomos/boton/boton';
import { VisorRamo } from '../../ui/organismos/visor-ramo/visor-ramo';

/** Página para recibir un ramo compartido. */
@Component({
  selector: 'app-pagina-recibir',
  imports: [VisorRamo, Boton, Aviso],
  templateUrl: './pagina-recibir.html',
  styleUrl: './pagina-recibir.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'irAlCarrito()',
  },
})
export class PaginaRecibir {
  private readonly compartir = inject(CompartirRamoService);
  private readonly estanteria = inject(EstanteriaStore);
  private readonly router = inject(Router);

  /** El "r" del enlace (Angular lo llena desde ?r=… gracias a withComponentInputBinding). */
  readonly r = input<string>();

  /** El ramo recibido y validado, o null si el enlace no sirve. */
  protected readonly ramo = computed(() => {
    const r = this.r();
    return r ? this.compartir.leer(r) : null;
  });

  /** true mientras se guarda. */
  protected readonly guardando = signal(false);
  /** Aviso de error al guardar. */
  protected readonly aviso = signal<string | null>(null);

  /** "Guardar en mi carrito": lo guarda y va a la sala, donde el ramo "llega". */
  protected async guardar(): Promise<void> {
    const ramo = this.ramo();
    if (!ramo || this.guardando()) return;
    this.guardando.set(true);
    try {
      const id = await this.compartir.guardarRecibido(ramo);
      this.estanteria.anunciarLlegada(id);
      await this.router.navigate(['/']);
    } catch {
      this.guardando.set(false);
      this.aviso.set('No se pudo guardar el ramo. Puede que el navegador no tenga espacio.');
    }
  }

  /** "No, gracias", Cerrar o Esc: va a la sala sin guardar. */
  protected irAlCarrito(): void {
    this.router.navigate(['/']);
  }
}
