/**
 * compartir-ramo.service.ts
 * -------------------------
 * Compartir un ramo por enlace, de un navegador a otro, sin servidor:
 * el ramo entero viaja DENTRO del enlace (comprimido).
 *
 *   Quien comparte:  ramo → texto comprimido → https://…/flores/#/recibir?r=<texto>
 *   Quien lo abre:   texto → ramo → se valida → vista previa → "Guardar en mi carrito"
 */
import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Ramo } from '../modelos/ramo';
import { CompartirRamos } from '../puertos/compartir-ramos';
import { leerId } from '../infraestructura/repositorio-local-storage';
import { generarId } from './azar';
import { EstanteriaStore } from './estanteria.store';
import { ValidadorRamoService } from './validador-ramo.service';

/** Desde este largo, el enlace puede fallar en algunas aplicaciones de mensajes. */
export const LARGO_MAXIMO_ENLACE = 8000;

/**
 * Qué pasó al compartir:
 *   - 'compartido': se abrió el menú de compartir del celular y se eligió una app.
 *   - 'cancelado': se abrió el menú pero se cerró sin elegir nada.
 *   - 'copiado': se copió el enlace al portapapeles.
 *   - 'muy-largo': el enlace pasa del máximo; mejor mandarlo como archivo.
 *   - 'error': no se pudo ni compartir ni copiar.
 */
export type ResultadoCompartir = 'compartido' | 'cancelado' | 'copiado' | 'muy-largo' | 'error';

/** Servicio para compartir y recibir ramos por enlace. */
@Injectable({ providedIn: 'root' })
export class CompartirRamoService {
  /** Cómo se empaca el ramo (el puerto; la implementación la elige app.config.ts). */
  private readonly empaque = inject(CompartirRamos);
  private readonly validador = inject(ValidadorRamoService);
  private readonly estanteria = inject(EstanteriaStore);
  /** El documento de la página (inyectado, para poder simularlo en las pruebas). */
  private readonly documento = inject(DOCUMENT);

  /**
   * Arma el enlace para compartir un ramo. Usa la dirección actual de la
   * página, así funciona igual en localhost que en GitHub Pages.
   * @param ramo el ramo
   */
  enlaceDe(ramo: Ramo): string {
    const { origin, pathname } = this.documento.location;
    // encodeURIComponent cambia el "+" por "%2B": sin esto, el router de Angular
    // lo leería como un espacio y el ramo llegaría dañado.
    return `${origin}${pathname}#/recibir?r=${encodeURIComponent(this.empaque.empacar(ramo))}`;
  }

  /**
   * Comparte un ramo. En el celular abre su menú de compartir (WhatsApp,
   * correo…); en el computador, o si no hay menú, copia el enlace.
   * @param ramo el ramo
   */
  async compartir(ramo: Ramo): Promise<ResultadoCompartir> {
    const enlace = this.enlaceDe(ramo);
    if (enlace.length > LARGO_MAXIMO_ENLACE) return 'muy-largo';

    const ventana = this.documento.defaultView;
    const navegador = ventana?.navigator;
    // (pointer: coarse) = se usa con el dedo. En computador el menú de
    // compartir del sistema es incómodo, y copiar el enlace es más práctico.
    const esTactil = ventana?.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (esTactil && navegador?.share) {
      try {
        await navegador.share({ title: ramo.nombre, text: `Te comparto un ramo: ${ramo.nombre}`, url: enlace });
        return 'compartido';
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return 'cancelado';
        // Otro error: se intenta copiar.
      }
    }
    try {
      await navegador!.clipboard.writeText(enlace);
      return 'copiado';
    } catch {
      return 'error';
    }
  }

  /**
   * Lee el ramo que viene en un enlace y lo valida igual que cualquier ramo
   * guardado. Devuelve null si el enlace está dañado o no trae un ramo.
   * @param texto el valor de "r" en el enlace
   */
  leer(texto: string): Ramo | null {
    const datos = this.empaque.desempacar(texto);
    return this.validador.limpiar(leerId(datos), datos);
  }

  /**
   * Guarda en la estantería un ramo recibido. Si ya hay uno con el mismo id
   * (por ejemplo, se abrió dos veces el mismo enlace), le pone un id nuevo
   * para no pisar el otro. La fecha de creación pasa a ser hoy, para que
   * quede de último en el carrito, como un ramo recién llegado.
   * @param ramo el ramo recibido (ya validado)
   * @returns el id con que quedó guardado
   */
  async guardarRecibido(ramo: Ramo): Promise<string> {
    if (this.estanteria.cargando()) await this.estanteria.cargar();
    const id = this.estanteria.buscar(ramo.id) ? generarId() : ramo.id;
    await this.estanteria.guardar({ ...ramo, id, creado: Date.now() });
    return id;
  }
}
