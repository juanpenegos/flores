/**
 * burbuja.ts
 * ----------
 * Átomo: una "burbuja" translúcida con el fondo un poco borroso, como un
 * vidrio esmerilado. Se usa para el contador de la sala. Muestra lo que se
 * le ponga adentro.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Caja translúcida redondeada. */
@Component({
  selector: 'app-burbuja',
  templateUrl: './burbuja.html',
  styleUrl: './burbuja.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Burbuja {}
