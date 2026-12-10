/**
 * plantilla-sala.ts
 * -----------------
 * Plantilla: solo organiza el espacio de la sala. No sabe qué va en cada
 * lugar; recibe las piezas "proyectadas" desde la página con atributos:
 *
 *   <app-plantilla-sala>
 *     <app-escena-sala escena />       → fondo a pantalla completa
 *     <header encabezado>…</header>     → arriba a la izquierda
 *     <app-contador contador />         → abajo a la izquierda
 *     <app-barra-controles controles /> → abajo al centro
 *   </app-plantilla-sala>
 */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Distribución de la sala en la pantalla. */
@Component({
  selector: 'app-plantilla-sala',
  templateUrl: './plantilla-sala.html',
  styleUrl: './plantilla-sala.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlantillaSala {
  /** true si la cámara está acercada: el encabezado se desvanece para no tapar los ramos. */
  readonly acercada = input(false);
}
