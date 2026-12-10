/**
 * aviso.ts
 * --------
 * Átomo: el mensajito oscuro que aparece abajo por unos segundos, por
 * ejemplo "Ramo quitado de la estantería." (el "toast" del prototipo).
 * Quien lo usa decide cuándo mostrarlo y cuándo quitarlo.
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Aviso flotante. */
@Component({
  selector: 'app-aviso',
  templateUrl: './aviso.html',
  styleUrl: './aviso.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // role="status": los lectores de pantalla leen el aviso sin interrumpir.
    role: 'status',
  },
})
export class Aviso {
  /** Texto del aviso; si es null no se muestra nada. */
  readonly mensaje = input<string | null>(null);
}
