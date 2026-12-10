/**
 * bucle-animacion.ts
 * ------------------
 * Un "bucle de animación": llama una función en cada cuadro de la pantalla
 * (unas 60 veces por segundo) usando requestAnimationFrame, que el navegador
 * pausa solo cuando la pestaña no se ve.
 */

/** Tope de tiempo por cuadro: si la pestaña estuvo oculta, nada da un salto enorme. */
const MAXIMO_DT = 0.05;

/**
 * Empieza el bucle.
 * @param alCuadro función que recibe los segundos desde el cuadro anterior
 * @returns una función que detiene el bucle
 */
export function iniciarBucleAnimacion(alCuadro: (dt: number) => void): () => void {
  let anterior = performance.now();
  let id = 0;
  const paso = (ahora: number): void => {
    const dt = Math.min(MAXIMO_DT, Math.max(0, (ahora - anterior) / 1000));
    anterior = ahora;
    alCuadro(dt);
    id = requestAnimationFrame(paso);
  };
  id = requestAnimationFrame(paso);
  return () => cancelAnimationFrame(id);
}
