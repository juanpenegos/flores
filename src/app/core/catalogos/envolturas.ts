/**
 * envolturas.ts
 * -------------
 * Catálogo de envolturas: papeles, jarrones y "solo amarrado"
 * (copiado de WRAPS y WDIMS del prototipo).
 * Para agregar una nueva: poner public/img/w-<clave>.webp, agregar la clave
 * a ClaveEnvoltura (modelos/envoltura.ts) y una entrada aquí.
 */
import { ClaveEnvoltura, Envoltura } from '../modelos/envoltura';

/** Todas las envolturas, en el orden en que aparecen en el taller. */
export const ENVOLTURAS: readonly Envoltura[] = [
  { clave: 'kraft', nombre: 'Papel kraft', forma: 'cono', esVidrio: false, color: '#c99a68', imagen: { ancho: 232, alto: 360 } },
  { clave: 'seda', nombre: 'Papel de seda', forma: 'cono', esVidrio: false, color: '#f1c4cc', imagen: { ancho: 274, alto: 360 } },
  { clave: 'periodico', nombre: 'Periódico', forma: 'cono', esVidrio: false, color: '#ece6d6', imagen: { ancho: 238, alto: 360 } },
  { clave: 'negro', nombre: 'Papel negro', forma: 'cono', esVidrio: false, color: '#2c2428', imagen: { ancho: 236, alto: 360 } },
  { clave: 'barro', nombre: 'Jarrón de barro', forma: 'jarron', esVidrio: false, altoJarron: 190, color: '#c0683e', imagen: { ancho: 225, alto: 352 } },
  { clave: 'ceramica', nombre: 'Jarrón de cerámica', forma: 'jarron', esVidrio: false, altoJarron: 200, color: '#f2efe8', imagen: { ancho: 206, alto: 359 } },
  { clave: 'vidrio', nombre: 'Frasco de vidrio', forma: 'jarron', esVidrio: true, altoJarron: 170, color: '#cfe3ea', imagen: { ancho: 201, alto: 349 } },
  { clave: 'botella', nombre: 'Botella verde', forma: 'jarron', esVidrio: false, altoJarron: 215, color: '#7fa35a', imagen: { ancho: 110, alto: 360 } },
  { clave: 'nada', nombre: 'Solo amarrado', forma: 'amarrado', esVidrio: false, color: '#557238' },
];

/** Envoltura que se usa cuando un ramo trae una que no existe. */
export const ENVOLTURA_POR_DEFECTO: ClaveEnvoltura = 'kraft';

/** Mapa clave → envoltura, para buscar rápido. */
export const MAPA_ENVOLTURAS: ReadonlyMap<string, Envoltura> = new Map(
  ENVOLTURAS.map((e) => [e.clave, e]),
);

/**
 * Dice si un texto es una clave de envoltura válida. Además, le "enseña" a
 * TypeScript que, si devuelve true, el texto es un ClaveEnvoltura.
 * @param valor cualquier cosa que venga de los datos
 */
export function esClaveEnvoltura(valor: unknown): valor is ClaveEnvoltura {
  return typeof valor === 'string' && MAPA_ENVOLTURAS.has(valor);
}

/**
 * Ruta de la imagen de una envoltura (relativa, para GitHub Pages).
 * @param clave clave de la envoltura
 */
export function rutaImagenEnvoltura(clave: ClaveEnvoltura): string {
  return `img/w-${clave}.webp`;
}
