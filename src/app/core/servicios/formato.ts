/**
 * formato.ts
 * ----------
 * Funciones pequeñas para mostrar datos bonito: fechas, dominios de enlaces
 * y nombres recortados. No guardan nada ni dependen de Angular.
 */

/**
 * Devuelve el dominio de un enlace sin "www.", por ejemplo
 * "https://www.youtube.com/watch?v=x" → "youtube.com".
 * Se usa cuando una flor tiene enlace pero no tiene "qué es".
 * @param enlace el enlace completo
 * @returns el dominio, o "enlace" si no se puede leer
 */
export function dominioDe(enlace: string | undefined): string {
  try {
    return new URL(enlace ?? '').hostname.replace(/^www\./, '');
  } catch {
    return 'enlace';
  }
}

/**
 * Escribe una fecha en español de Colombia, por ejemplo "10 de diciembre de 2026".
 * @param milisegundos la fecha como Date.now()
 * @returns texto vacío si la fecha es 0 (ramo sin fecha)
 */
export function fechaLarga(milisegundos: number): string {
  if (!milisegundos) return '';
  return new Date(milisegundos).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
}

/**
 * Recorta un texto largo y le pone "…" al final.
 * @param texto el texto
 * @param maximo cuántos caracteres caben; si se pasa, se dejan maximo - 1 y "…"
 */
export function recortar(texto: string, maximo: number): string {
  return texto.length > maximo ? texto.slice(0, maximo - 1) + '…' : texto;
}
