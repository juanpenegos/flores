/**
 * app.routes.ts
 * -------------
 * Lista de las "direcciones" de la página y qué página se muestra en cada una.
 * Las páginas se cargan con loadComponent (carga perezosa): el navegador solo
 * descarga el código de una página cuando de verdad se visita.
 *
 *   - ''            → la sala con el carrito
 *   - 'taller'      → armar un ramo nuevo
 *   - 'taller/:id'  → editar el ramo con ese id
 *   - 'recibir'     → abrir un ramo que alguien compartió por enlace (?r=…)
 */
import { Routes } from '@angular/router';

/** Tabla de rutas de la aplicación. */
export const rutas: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./paginas/pagina-sala/pagina-sala').then((m) => m.PaginaSala),
  },
  {
    path: 'taller',
    loadComponent: () =>
      import('./paginas/pagina-taller/pagina-taller').then((m) => m.PaginaTaller),
  },
  {
    // ":id" es un pedazo variable de la dirección; llega al input id() de la página.
    path: 'taller/:id',
    loadComponent: () =>
      import('./paginas/pagina-taller/pagina-taller').then((m) => m.PaginaTaller),
  },
  {
    path: 'recibir',
    loadComponent: () =>
      import('./paginas/pagina-recibir/pagina-recibir').then((m) => m.PaginaRecibir),
  },
  // Cualquier dirección desconocida vuelve a la sala.
  { path: '**', redirectTo: '' },
];
