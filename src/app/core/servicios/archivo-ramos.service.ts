/**
 * archivo-ramos.service.ts
 * ------------------------
 * Exportar e importar ramos como archivo .json. Sirve para:
 *   - pasar todos los ramos de un computador a otro;
 *   - tener una copia de seguridad;
 *   - mandar un ramo cuyo enlace quedó demasiado largo.
 *
 * Al cargar un archivo, los ramos se SUMAN: los que ya están (mismo id) se
 * saltan y nunca se borra nada.
 */
import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Ramo } from '../modelos/ramo';
import { leerId } from '../infraestructura/repositorio-local-storage';
import { EstanteriaStore } from './estanteria.store';
import { ValidadorRamoService } from './validador-ramo.service';

/** Tamaño máximo de archivo que se acepta (5 MB es muchísimo para ramos). */
const TAMANO_MAXIMO = 5 * 1024 * 1024;

/** Resultado de cargar un archivo. */
export interface ResultadoCarga {
  /** false si el archivo no se pudo leer o no trae ramos. */
  valido: boolean;
  /** Cuántos ramos nuevos se agregaron. */
  agregados: number;
  /** Cuántos se saltaron porque ya estaban. */
  repetidos: number;
}

/** Servicio para descargar y cargar archivos de ramos. */
@Injectable({ providedIn: 'root' })
export class ArchivoRamosService {
  private readonly estanteria = inject(EstanteriaStore);
  private readonly validador = inject(ValidadorRamoService);
  private readonly documento = inject(DOCUMENT);

  /**
   * Descarga ramos en un archivo. Por defecto, todos y con el nombre
   * ramos-AAAA-MM-DD.json (la fecha de hoy).
   * @param ramos los ramos a guardar en el archivo
   * @param nombre nombre del archivo
   */
  descargar(ramos: readonly Ramo[] = this.estanteria.ramos(), nombre = `ramos-${fechaDeHoy()}.json`): void {
    const contenido = JSON.stringify({ app: 'lirios-y-flores', version: 1, ramos }, null, 2);
    // Un Blob es un "archivo en memoria"; createObjectURL le da una dirección
    // temporal, y un <a download> la descarga sin pasar por ningún servidor.
    const url = URL.createObjectURL(new Blob([contenido], { type: 'application/json' }));
    const enlace = this.documento.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); // liberar la memoria
  }

  /**
   * Lee el texto de un archivo y devuelve sus ramos válidos (los dañados se
   * descartan). Acepta el formato propio { ramos: [...] } y también una lista
   * suelta [...]. Devuelve null si el texto no es de ramos.
   * @param texto el contenido del archivo
   */
  leerTexto(texto: string): Ramo[] | null {
    let datos: unknown;
    try {
      datos = JSON.parse(texto);
    } catch {
      return null;
    }
    const lista = Array.isArray(datos) ? datos : (datos as { ramos?: unknown } | null)?.ramos;
    if (!Array.isArray(lista)) return null;
    return lista.map((d: unknown) => this.validador.limpiar(leerId(d), d)).filter((r): r is Ramo => r !== null);
  }

  /**
   * Carga un archivo elegido por la persona y suma sus ramos a la estantería.
   * @param archivo el archivo del <input type="file">
   */
  async cargar(archivo: File): Promise<ResultadoCarga> {
    const invalido: ResultadoCarga = { valido: false, agregados: 0, repetidos: 0 };
    if (archivo.size > TAMANO_MAXIMO) return invalido;
    const ramos = this.leerTexto(await archivo.text());
    if (!ramos || ramos.length === 0) return invalido;

    if (this.estanteria.cargando()) await this.estanteria.cargar();
    // Solo los que no están; el Set evita repetir uno que venga dos veces en el mismo archivo.
    const vistos = new Set(this.estanteria.ramos().map((r) => r.id));
    const nuevos = ramos.filter((r) => !vistos.has(r.id) && vistos.add(r.id));
    await this.estanteria.guardarVarios(nuevos);
    return { valido: true, agregados: nuevos.length, repetidos: ramos.length - nuevos.length };
  }
}

/** La fecha de hoy como AAAA-MM-DD, en la hora local (no en la de Londres). */
function fechaDeHoy(): string {
  const hoy = new Date();
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
}
