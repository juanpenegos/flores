/**
 * cintas.ts
 * ---------
 * Catálogo de cintas (copiado de CINTAS del prototipo).
 * El ramo guarda el ÍNDICE de la cinta (0 = Marfil, 1 = Roja…), así que
 * las nuevas se agregan siempre AL FINAL para no cambiar los ramos viejos.
 */
import { Cinta } from '../modelos/cinta';

/** Todas las cintas. No cambiar el orden: los ramos guardan el índice. */
export const CINTAS: readonly Cinta[] = [
  { nombre: 'Marfil', color: '#f3e6cf' },
  { nombre: 'Roja', color: '#b3203a' },
  { nombre: 'Salvia', color: '#8aa58a' },
  { nombre: 'Negra', color: '#1f1a1d' },
  { nombre: 'Rosada', color: '#e9a3b5' },
  { nombre: 'Dorada', color: '#d9a441' },
];
