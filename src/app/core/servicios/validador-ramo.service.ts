/**
 * validador-ramo.service.ts
 * -------------------------
 * Limpia y valida un ramo que viene "de afuera": del almacenamiento, de un
 * enlace compartido o de un archivo. Es la función clean() del prototipo.
 *
 * ¿Por qué hace falta? Porque esos datos pueden venir dañados o hasta con
 * trampas (por ejemplo, un enlace "javascript:" que ejecuta código al hacer
 * clic). Aquí todo se recorta a su tamaño máximo, lo inválido se descarta
 * y lo que falte se rellena con un valor por defecto. Lo que sale de aquí
 * siempre es un Ramo correcto.
 */
import { Injectable } from '@angular/core';
import { CINTAS } from '../catalogos/cintas';
import { ENVOLTURA_POR_DEFECTO, esClaveEnvoltura } from '../catalogos/envolturas';
import { LIMITES, NOMBRE_POR_DEFECTO } from '../catalogos/limites';
import { MAPA_TIPOS_FLOR } from '../catalogos/tipos-flor';
import { Flor } from '../modelos/flor';
import { Ramo } from '../modelos/ramo';

/** Un objeto cualquiera cuyos campos todavía no sabemos si son válidos. */
type ObjetoDesconocido = Record<string, unknown>;

/** Solo se aceptan enlaces que empiecen por https:// (mayúsculas o minúsculas). */
const PATRON_HTTPS = /^https:\/\//i;

/** Servicio que convierte datos desconocidos en un Ramo válido. */
@Injectable({ providedIn: 'root' })
export class ValidadorRamoService {
  /**
   * Limpia un ramo.
   * @param id identificador que tendrá el ramo
   * @param datos lo que llegó (puede ser cualquier cosa)
   * @returns el ramo limpio, o null si los datos no parecen un ramo
   *          (no son un objeto o no traen una lista de flores)
   */
  limpiar(id: unknown, datos: unknown): Ramo | null {
    if (!esObjeto(datos) || !Array.isArray(datos['flores'])) {
      return null;
    }

    // Primero cortamos a 100 y DESPUÉS quitamos las inválidas, igual que el
    // prototipo. Así un ramo nunca pasa de 100 aunque venga con miles.
    const flores = (datos['flores'] as unknown[])
      .slice(0, LIMITES.flores)
      .map((f) => this.limpiarFlor(f))
      .filter((f): f is Flor => f !== null);

    return {
      id: String(id),
      nombre: String(datos['nombre'] || NOMBRE_POR_DEFECTO).slice(0, LIMITES.nombre),
      nota: String(datos['nota'] || '').slice(0, LIMITES.nota),
      autor: String(datos['autor'] || '').slice(0, LIMITES.autor),
      envoltura: esClaveEnvoltura(datos['envoltura'])
        ? datos['envoltura']
        : ENVOLTURA_POR_DEFECTO,
      // El resto (%) de dividir por la cantidad de cintas asegura un índice
      // entre 0 y 5 aunque llegue 99 o -3.
      cinta: Math.abs(aEntero(datos['cinta'])) % CINTAS.length,
      // La semilla 0 no sirve (daría siempre el mismo ramo para todos), así que se cambia por 1.
      semilla: aEntero(datos['semilla']) || 1,
      creado: Number(datos['creado']) || 0,
      editado: Number(datos['editado']) || 0,
      flores,
    };
  }

  /**
   * Limpia una flor.
   * @param datos lo que llegó como flor
   * @returns la flor limpia, o null si no es un objeto o su tipo no existe
   */
  limpiarFlor(datos: unknown): Flor | null {
    if (!esObjeto(datos)) {
      return null;
    }
    const tipo = MAPA_TIPOS_FLOR.get(String(datos['t']));
    if (!tipo) {
      return null;
    }

    // El color tiene que ser un índice que exista para ese tipo de flor.
    const flor: Flor = {
      t: tipo.clave,
      c: limitar(aEntero(datos['c']), 0, tipo.colores.length - 1),
    };

    // El enlace solo se guarda si es https://. Así se bloquean "javascript:",
    // "data:" y otros enlaces que podrían ser peligrosos.
    const enlace = datos['u'];
    if (typeof enlace === 'string' && PATRON_HTTPS.test(enlace)) {
      flor.u = enlace.slice(0, LIMITES.enlace);
    }

    const queEs = datos['ti'];
    if (typeof queEs === 'string' && queEs) {
      flor.ti = queEs.slice(0, LIMITES.queEs);
    }

    // La posición a mano solo cuenta si vienen las dos (x e y) como números.
    const x = datos['x'];
    const y = datos['y'];
    if (Number.isFinite(x) && Number.isFinite(y)) {
      flor.x = limitar(x as number, 0, LIMITES.anchoLienzo);
      flor.y = limitar(y as number, 0, LIMITES.altoLienzo);
    }

    return flor;
  }
}

/**
 * Dice si algo es un objeto normal (no null, no lista).
 * @param valor cualquier cosa
 */
function esObjeto(valor: unknown): valor is ObjetoDesconocido {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

/**
 * Convierte cualquier cosa a entero, igual que "valor | 0" en JavaScript:
 * quita los decimales y lo que no sea número se vuelve 0.
 * @param valor cualquier cosa
 */
function aEntero(valor: unknown): number {
  return Number(valor) | 0;
}

/**
 * Deja un número dentro de un rango.
 * @param valor número a limitar
 * @param minimo valor más pequeño permitido
 * @param maximo valor más grande permitido
 */
function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.max(minimo, Math.min(maximo, valor));
}
