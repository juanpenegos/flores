/**
 * diseno-ramo.service.spec.ts
 * ---------------------------
 * Pruebas del diseño en espiral: la misma semilla tiene que dar siempre el
 * mismo ramo, y los números tienen que ser los mismos del prototipo (así los
 * ramos que Luisa ya armó se ven igual en la versión nueva).
 */
import { TestBed } from '@angular/core/testing';
import { Flor } from '../modelos/flor';
import { DisenoRamoService } from './diseno-ramo.service';

describe('DisenoRamoService', () => {
  let diseno: DisenoRamoService;

  beforeEach(() => {
    diseno = TestBed.inject(DisenoRamoService);
  });

  const flores: Flor[] = [
    { t: 'rosa', c: 0 },
    { t: 'lavanda', c: 0 },
    { t: 'girasol', c: 1 },
    { t: 'cala', c: 0, x: 150, y: 200 },
  ];

  it('con la misma semilla da exactamente el mismo resultado', () => {
    const a = diseno.calcular({ semilla: 12345, flores });
    const b = diseno.calcular({ semilla: 12345, flores });
    expect(a).toEqual(b);
  });

  it('con otra semilla acomoda las flores distinto', () => {
    const a = diseno.calcular({ semilla: 12345, flores });
    const b = diseno.calcular({ semilla: 54321, flores });
    expect(a.posiciones[0]).not.toEqual(b.posiciones[0]);
  });

  it('da los mismos números que layout() del prototipo', () => {
    // Valores sacados corriendo el código original del prototipo con este mismo ramo.
    const r = diseno.calcular({ semilla: 12345, flores });
    expect(r.radioX).toBeCloseTo(103.40276, 4);
    expect(r.radioY).toBeCloseTo(88.92637, 4);
    expect(r.centroY).toBeCloseTo(251.07363, 4);
    expect(r.escalaBase).toBe(1.25);

    const esperadas = [
      { x: 231.63230, y: 260.34151, rotacion: 12.68236, escala: 1.29599 },
      { x: 144.51941, y: 275.18531, rotacion: -21.87964, escala: 1.28823 },
      { x: 229.80260, y: 194.22782, rotacion: 9.19929, escala: 1.23319 },
      { x: 150, y: 200, rotacion: -12.75510, escala: 1.23891 },
    ];
    r.posiciones.forEach((p, i) => {
      expect(p.x).toBeCloseTo(esperadas[i].x, 4);
      expect(p.y).toBeCloseTo(esperadas[i].y, 4);
      expect(p.rotacion).toBeCloseTo(esperadas[i].rotacion, 4);
      expect(p.escala).toBeCloseTo(esperadas[i].escala, 4);
    });
  });

  it('respeta la posición puesta a mano', () => {
    const r = diseno.calcular({ semilla: 1, flores });
    expect(r.posiciones[3].x).toBe(150);
    expect(r.posiciones[3].y).toBe(200);
  });

  it('un ramo vacío no tiene posiciones', () => {
    expect(diseno.calcular({ semilla: 1, flores: [] }).posiciones).toEqual([]);
  });

  it('con muchas flores las hace más pequeñas, pero nunca menos de 0.42', () => {
    const pocas = diseno.calcular({ semilla: 1, flores: [{ t: 'rosa', c: 0 }] });
    const cien = diseno.calcular({ semilla: 1, flores: Array.from({ length: 100 }, () => ({ t: 'rosa', c: 0 })) });
    expect(cien.escalaBase).toBeLessThan(pocas.escalaBase);
    expect(cien.escalaBase).toBeGreaterThanOrEqual(0.42);
  });

  it('las hojas son 8, siempre iguales con la misma semilla, y no hay si el ramo está vacío', () => {
    const r = { semilla: 99, flores };
    const a = diseno.calcularHojas(r, diseno.calcular(r));
    const b = diseno.calcularHojas(r, diseno.calcular(r));
    expect(a.length).toBe(8);
    expect(a).toEqual(b);
    const vacio = { semilla: 99, flores: [] };
    expect(diseno.calcularHojas(vacio, diseno.calcular(vacio))).toEqual([]);
  });

  it('una semilla 0 se trata igual que 1', () => {
    expect(diseno.calcular({ semilla: 0, flores })).toEqual(diseno.calcular({ semilla: 1, flores }));
  });
});
