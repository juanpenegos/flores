/**
 * barra-controles.ts
 * ------------------
 * Organismo: la barra translúcida de abajo, con la ayuda de cómo moverse y
 * el botón "Armar un ramo".
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Boton } from '../../atomos/boton/boton';

/** Barra de controles de la sala. */
@Component({
  selector: 'app-barra-controles',
  imports: [Boton],
  templateUrl: './barra-controles.html',
  styleUrl: './barra-controles.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'navigation', 'aria-label': 'Controles' },
})
export class BarraControles {
  /** true si la cámara está acercada; entonces se esconde la ayuda. */
  readonly acercada = input(false);

  /** Avisa que se quiere armar un ramo nuevo. */
  readonly armarRamo = output<void>();
}
