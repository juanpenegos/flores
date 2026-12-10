/**
 * app.config.ts
 * -------------
 * Configuración general de la aplicación: aquí se le dice a Angular qué
 * "proveedores" (servicios y herramientas) existen.
 *
 * Aquí se elige qué implementación concreta usa cada puerto
 * (por ejemplo, RepositorioRamos → RepositorioIndexedDb). Ese es el principio
 * de inversión de dependencias: los componentes solo conocen la clase
 * abstracta y este archivo decide cuál se usa de verdad.
 */
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { rutas } from './app.routes';
import { CompartirEnlaceComprimido } from './core/infraestructura/compartir-enlace-comprimido';
import { RepositorioIndexedDb } from './core/infraestructura/repositorio-indexed-db';
import { RepositorioLocalStorage } from './core/infraestructura/repositorio-local-storage';
import { CompartirRamos } from './core/puertos/compartir-ramos';
import { EscritorRamos, LectorRamos, RepositorioRamos } from './core/puertos/repositorio-ramos';

/** Configuración que recibe bootstrapApplication en main.ts. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withHashLocation pone las rutas después de un "#" (ej. /#/taller).
    // ¿Por qué? GitHub Pages solo sirve archivos: si alguien recarga
    // /flores/taller, el servidor buscaría un archivo "taller" que no existe
    // y daría error 404. Con el "#", el servidor siempre entrega index.html
    // y Angular lee la ruta del lado del navegador.
    // withComponentInputBinding: los pedazos de la dirección (como el :id de
    // #/taller/:id) llegan solos a los input() de la página con el mismo nombre.
    provideRouter(rutas, withHashLocation(), withComponentInputBinding()),

    // Dónde se guardan los ramos: IndexedDB, que por dentro usa localStorage
    // como respaldo (por eso también se provee RepositorioLocalStorage).
    // Para cambiar de almacenamiento basta con cambiar useClass aquí.
    { provide: RepositorioRamos, useClass: RepositorioIndexedDb },
    RepositorioLocalStorage,
    // Quien pida solo el lector o solo el escritor recibe el mismo repositorio.
    { provide: LectorRamos, useExisting: RepositorioRamos },
    { provide: EscritorRamos, useExisting: RepositorioRamos },
    // Cómo se empaca un ramo para compartirlo por enlace.
    { provide: CompartirRamos, useClass: CompartirEnlaceComprimido },
  ],
};
