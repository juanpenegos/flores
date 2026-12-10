/**
 * compartir-enlace-comprimido.ts
 * ------------------------------
 * Empaca un ramo para un enlace: lo pasa a JSON y lo comprime con la
 * librería lz-string. compressToEncodedURIComponent da un texto que solo usa
 * letras, números y + - $, así que va bien dentro de una dirección web.
 * Comprimir importa: un ramo con 30 enlaces queda varias veces más corto.
 */
import { Injectable } from '@angular/core';
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import { Ramo } from '../modelos/ramo';
import { CompartirRamos } from '../puertos/compartir-ramos';

/** Implementación de CompartirRamos con JSON comprimido. */
@Injectable()
export class CompartirEnlaceComprimido extends CompartirRamos {
  /** @inheritdoc */
  empacar(ramo: Ramo): string {
    return compressToEncodedURIComponent(JSON.stringify(ramo));
  }

  /** @inheritdoc */
  desempacar(texto: string): unknown {
    try {
      const json = decompressFromEncodedURIComponent(texto);
      return json ? JSON.parse(json) : null;
    } catch {
      // Enlace cortado o modificado: no es un ramo.
      return null;
    }
  }
}
