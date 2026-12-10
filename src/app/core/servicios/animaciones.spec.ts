/**
 * animaciones.spec.ts
 * -------------------
 * Pruebas del vuelo de las mariposas y del paseo de los perros. Como son
 * funciones puras, se prueban sin pantalla: se simulan muchos cuadros.
 */
import { SEPARACION_CARRITOS, X_PRIMER_CARRITO } from '../catalogos/escena';
import { crearAleatorio } from './azar';
import { RAZAS, avanzarPerro, crearPerro, limitesPaseo, saltoTrote } from './paseo-perros';
import { avanzarMariposa, crearMariposa, destinoAlAzar } from './vuelo-mariposas';

describe('vuelo de las mariposas', () => {
  const ancho = 1800;

  it('elige destinos cerca de los puestos del carrito', () => {
    const azar = crearAleatorio(7);
    for (let i = 0; i < 50; i++) {
      const d = destinoAlAzar(2, azar);
      expect(d.x).toBeGreaterThan(X_PRIMER_CARRITO - 100);
      expect(d.x).toBeLessThan(X_PRIMER_CARRITO + 2 * SEPARACION_CARRITOS);
      expect(d.y).toBeLessThan(1000);
    }
  });

  it('se acerca a su destino con el tiempo', () => {
    const azar = crearAleatorio(3);
    const m = crearMariposa(azar);
    avanzarMariposa(m, 0.016, ancho, 1, azar);
    const destino = m.destino!;
    const distancia = () => Math.hypot(destino.x - m.x * ancho, destino.y - m.y);
    const inicial = distancia();
    // 4 segundos de vuelo, sin dejar que cambie de destino.
    for (let i = 0; i < 250 && m.destino === destino; i++) avanzarMariposa(m, 0.016, ancho, 1, azar);
    expect(m.destino === destino ? distancia() : 0).toBeLessThan(inicial);
  });

  it('nunca da posiciones inválidas, aunque vuele mucho rato', () => {
    const azar = crearAleatorio(11);
    const m = crearMariposa(azar);
    for (let i = 0; i < 5000; i++) avanzarMariposa(m, 0.05, ancho, 1, azar);
    expect(Number.isFinite(m.x) && Number.isFinite(m.y)).toBeTrue();
  });
});

describe('paseo de los perros', () => {
  it('camina, se detiene y se queda dentro del andén', () => {
    const azar = crearAleatorio(5);
    const raza = RAZAS[0];
    const p = crearPerro(azar);
    const { desde, hasta } = limitesPaseo(1);
    let camino = false;
    const cuadros = new Set<number>();
    for (let i = 0; i < 3000; i++) {
      avanzarPerro(p, raza, 0.05, 1, azar);
      camino ||= p.caminando;
      if (p.caminando) cuadros.add(p.cuadro);
      // Puede pasarse 220 del borde (cuando lo empujan para que el paseo se note).
      expect(p.x).toBeGreaterThan(desde - 230);
      expect(p.x).toBeLessThan(hasta + 230);
    }
    expect(camino).toBeTrue();
    expect(cuadros.size).withContext('alterna las dos patas').toBe(2);
  });

  it('quieto no salta y tiene las patas en su lugar', () => {
    const p = crearPerro(crearAleatorio(1));
    avanzarPerro(p, RAZAS[1], 0.01, 1);
    expect(p.caminando).toBeFalse();
    expect(saltoTrote(p)).toBe(0);
    expect(p.cuadro).toBe(0);
  });
});
