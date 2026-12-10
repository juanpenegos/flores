/**
 * app.ts
 * ------
 * Componente raíz: la "caja" más grande de la aplicación. Tiene la
 * biblioteca de flores (imágenes que usan todos los ramos) y un
 * <router-outlet>, que es el hueco donde Angular pone la página que toque
 * según la ruta (sala, taller…).
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BibliotecaFlores } from './ui/organismos/biblioteca-flores/biblioteca-flores';

/** Componente raíz que solo aloja las páginas. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BibliotecaFlores],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  // OnPush: Angular solo vuelve a dibujar el componente cuando cambia
  // una signal o un input. Es más rápido que revisar todo a cada rato.
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
