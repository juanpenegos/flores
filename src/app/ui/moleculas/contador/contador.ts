/**
 * contador.ts
 * -----------
 * Molécula: la burbuja de abajo a la izquierda que dice cuántos ramos,
 * flores y enlaces hay, por ejemplo "3 ramos · 42 flores · 5 enlaces".
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Ramo } from '../../../core/modelos/ramo';
import { Burbuja } from '../../atomos/burbuja/burbuja';

/** Contador de ramos, flores y enlaces. */
@Component({
  selector: 'app-contador',
  imports: [Burbuja],
  templateUrl: './contador.html',
  styleUrl: './contador.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contador {
  /** Todos los ramos del carrito. */
  readonly ramos = input.required<readonly Ramo[]>();
  /** true mientras se leen los ramos guardados. */
  readonly cargando = input(false);

  /** El texto que se muestra, calculado a partir de los ramos. */
  protected readonly texto = computed(() => {
    if (this.cargando()) {
      return 'Cargando la estantería…';
    }
    const ramos = this.ramos();
    if (ramos.length === 0) {
      return 'Todavía no hay ramos. El primero lo armas tú.';
    }
    // reduce va sumando: empieza en 0 y a cada ramo le suma sus flores.
    const flores = ramos.reduce((suma, r) => suma + r.flores.length, 0);
    const enlaces = ramos.reduce((suma, r) => suma + r.flores.filter((f) => f.u).length, 0);
    return (
      `${ramos.length} ${ramos.length === 1 ? 'ramo' : 'ramos'} · ` +
      `${flores} flores · ` +
      `${enlaces} ${enlaces === 1 ? 'enlace' : 'enlaces'}`
    );
  });
}
