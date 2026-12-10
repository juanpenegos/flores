/**
 * tipos-flor.ts
 * -------------
 * Catálogo de los tipos de flor y sus colores (copiado de TYPES y DIMS del
 * prototipo).
 *
 * ¿Cómo agregar una flor nueva? (principio abierto/cerrado)
 *   1. Poner su imagen en public/img/<clave>-<indice>.webp (una por color).
 *   2. Agregar una entrada abajo con la función tipo(...).
 * No hay que tocar ningún componente: todos leen este catálogo.
 */
import { TamanoImagen } from '../modelos/envoltura';
import { ColorFlor, TipoFlor } from '../modelos/tipo-flor';

/** Datos de un color tal como se escriben abajo: [nombre, hex, ancho, alto, conTallo?]. */
type ColorCrudo = [nombre: string, hex: string, ancho: number, alto: number, conTallo?: boolean];

/**
 * Arma un TipoFlor a partir de datos cortos, para que la tabla de abajo se lea fácil.
 * @param clave clave del tipo, igual al comienzo del nombre de sus imágenes
 * @param nombre nombre que se muestra
 * @param espiga true si es una flor alargada que se inclina más
 * @param conTallo true si TODAS sus imágenes traen tallo largo
 * @param colores lista de colores con el tamaño de su imagen
 */
function tipo(
  clave: string,
  nombre: string,
  espiga: boolean,
  conTallo: boolean,
  colores: ColorCrudo[],
): TipoFlor {
  return {
    clave,
    nombre,
    espiga,
    colores: colores.map(
      ([nombreColor, hex, ancho, alto, talloPropio]): ColorFlor => ({
        nombre: nombreColor,
        hex,
        imagen: { ancho, alto },
        // Un color puede tener tallo aunque su tipo no (la hortensia lila).
        conTallo: talloPropio ?? conTallo,
      }),
    ),
  };
}

/** Todos los tipos de flor, en el orden en que aparecen en el taller. */
export const TIPOS_FLOR: readonly TipoFlor[] = [
  tipo('rosa', 'Rosa', false, false, [
    ['Roja', '#b3203a', 270, 260],
    ['Rosa palo', '#e79fac', 279, 261],
    ['Durazno', '#f0a27a', 288, 251],
    ['Crema', '#efe3c8', 288, 277],
  ]),
  tipo('peonia', 'Peonía', false, false, [
    ['Rosa fuerte', '#d9577f', 291, 279],
    ['Coral', '#f07a62', 290, 275],
    ['Blanca', '#f3ece6', 297, 279],
  ]),
  tipo('ranunculo', 'Ranúnculo', false, false, [
    ['Naranja', '#ec7b2f', 266, 258],
    ['Amarillo', '#f3c33c', 264, 259],
    ['Fucsia', '#d43a7a', 260, 256],
  ]),
  tipo('orquidea', 'Orquídea', false, false, [
    ['Magenta', '#c95ab4', 300, 281],
    ['Blanca', '#f5f0f2', 300, 263],
  ]),
  tipo('girasol', 'Girasol', false, false, [
    ['Amarillo', '#f3b91f', 291, 287],
    ['Atardecer', '#d9642a', 292, 286],
  ]),
  tipo('margarita', 'Margarita', false, false, [
    ['Blanca', '#f4f1ea', 272, 267],
    ['Lila', '#c5a9e8', 278, 271],
  ]),
  tipo('anemona', 'Anémona', false, false, [
    ['Blanca', '#f5f2f0', 281, 278],
    ['Roja', '#c8243a', 284, 267],
    ['Violeta', '#7a4fa8', 272, 272],
  ]),
  tipo('clavel', 'Clavel', false, false, [
    ['Rojo', '#c42a3e', 282, 270],
    ['Rosa', '#f08fae', 273, 269],
    ['Blanco', '#f4efe9', 285, 275],
  ]),
  tipo('hortensia', 'Hortensia', false, false, [
    ['Azul', '#7fa3d9', 286, 279],
    ['Rosa', '#e6a0c4', 286, 275],
    ['Lila', '#b49be0', 236, 290, true],
  ]),
  tipo('tulipan', 'Tulipán', true, true, [
    ['Rojo', '#d0293a', 154, 274],
    ['Amarillo', '#f4c430', 140, 274],
    ['Rosa', '#ee8fb0', 142, 276],
    ['Morado', '#6c2f7e', 150, 277],
  ]),
  tipo('lirio', 'Lirio', true, true, [['Blanco', '#f6f2ea', 263, 300]]),
  tipo('cala', 'Cala', true, true, [
    ['Blanca', '#f3efe6', 183, 278],
    ['Amarilla', '#f2c94c', 160, 275],
  ]),
  tipo('heliconia', 'Heliconia', true, true, [['Roja', '#d1332b', 165, 298]]),
  tipo('lavanda', 'Lavanda', true, true, [['Lavanda', '#8f78c9', 129, 297]]),
  tipo('eucalipto', 'Eucalipto', true, true, [['Eucalipto', '#8fae9e', 200, 300]]),
  tipo('helecho', 'Helecho', true, true, [['Helecho', '#5f8f3a', 199, 300]]),
];

/**
 * Mapa clave → tipo, para buscar rápido un tipo por su clave
 * (por ejemplo MAPA_TIPOS_FLOR.get('rosa')). Es como un HashMap de Java.
 */
export const MAPA_TIPOS_FLOR: ReadonlyMap<string, TipoFlor> = new Map(
  TIPOS_FLOR.map((t) => [t.clave, t]),
);

/**
 * Devuelve la ruta de la imagen de una flor de cierto tipo y color.
 * Es relativa (sin "/" al inicio) para que funcione en GitHub Pages.
 * @param clave clave del tipo, por ejemplo 'rosa'
 * @param indiceColor índice del color, por ejemplo 2
 */
export function rutaImagenFlor(clave: string, indiceColor: number): string {
  return `img/${clave}-${indiceColor}.webp`;
}

/** Tamaño de imagen que se usa si una flor no aparece en el catálogo (no debería pasar). */
export const TAMANO_IMAGEN_POR_DEFECTO: TamanoImagen = { ancho: 100, alto: 100 };
