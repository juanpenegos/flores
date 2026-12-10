/**
 * plantilla-taller.ts
 * -------------------
 * Plantilla: organiza el espacio del taller. Fondo de pared, la barra
 * arriba y tres columnas debajo (paleta, ramo y opciones). En el celular las
 * columnas se apilan: primero el ramo, luego la paleta y al final las opciones.
 *
 *   <app-plantilla-taller>
 *     <… barra />       → barra superior
 *     <… paleta />      → columna izquierda
 *     <… escenario />   → centro
 *     <… opciones />    → columna derecha
 *   </app-plantilla-taller>
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Distribución del taller. */
@Component({
  selector: 'app-plantilla-taller',
  templateUrl: './plantilla-taller.html',
  styleUrl: './plantilla-taller.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // El taller se comporta como un panel: role="dialog" y título para lectores de pantalla.
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'titulo-taller',
  },
})
export class PlantillaTaller {}
