/**
 * azar.ts
 * -------
 * Un generador de números "al azar" que siempre da la MISMA secuencia si se
 * le da la misma semilla (copiado de rng() del prototipo; el algoritmo se
 * llama "mulberry32").
 *
 * ¿Por qué no usar Math.random()? Porque Math.random() da números distintos
 * cada vez: el ramo se vería diferente cada vez que se abre. Con una semilla
 * guardada en el ramo, Luisa y Alejo ven exactamente el mismo ramo.
 */

/**
 * Crea un generador de números entre 0 (incluido) y 1 (sin incluir).
 * Cada llamada a la función devuelta da el siguiente número de la secuencia.
 *
 * @param semilla número de partida; con la misma semilla, la misma secuencia
 * @returns una función que, cada vez que se llama, devuelve otro número
 *
 * @example
 * const azar = crearAleatorio(42);
 * azar(); // siempre el mismo primer número para la semilla 42
 */
export function crearAleatorio(semilla: number): () => number {
  // "estado" es la memoria del generador: cambia con cada número que da.
  let estado = semilla;
  return () => {
    // Paso 1: forzar a entero de 32 bits (|0) y avanzar el estado sumando
    // una constante grande e impar. Así nunca se queda pegado en un valor.
    estado |= 0;
    estado = (estado + 0x6d2b79f5) | 0;
    // Paso 2: "revolver" los bits con desplazamientos (>>>) y
    // multiplicaciones de 32 bits (Math.imul). Esto hace que números de
    // estado parecidos den resultados muy distintos.
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    // Paso 3: convertir a un entero positivo (>>> 0) y dividir por 2^32
    // para que quede entre 0 y 1.
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Crea un id nuevo para un ramo, igual que el prototipo: la fecha actual en
 * base 36 (letras y números) más 5 caracteres al azar. Por ejemplo "miz3k2p4x9q".
 * Es casi imposible que dos ramos saquen el mismo.
 */
export function generarId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Crea una semilla nueva al azar para un ramo recién creado.
 * Nunca devuelve 0, porque el validador trata el 0 como "sin semilla".
 */
export function nuevaSemilla(): number {
  return ((Math.random() * 1e9) | 0) || 1;
}
