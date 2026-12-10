/**
 * validador-ramo.service.spec.ts
 * ------------------------------
 * Pruebas del validador: comprueban que cualquier dato raro se convierte en
 * un ramo correcto o se rechaza, igual que clean() del prototipo.
 */
import { TestBed } from '@angular/core/testing';
import { ValidadorRamoService } from './validador-ramo.service';

describe('ValidadorRamoService', () => {
  let validador: ValidadorRamoService;

  beforeEach(() => {
    validador = TestBed.inject(ValidadorRamoService);
  });

  /** Crea una lista de n rosas rojas para las pruebas. */
  const rosas = (n: number) => Array.from({ length: n }, () => ({ t: 'rosa', c: 0 }));

  describe('cuando los datos no son un ramo', () => {
    it('rechaza null, textos y listas', () => {
      expect(validador.limpiar('a', null)).toBeNull();
      expect(validador.limpiar('a', 'hola')).toBeNull();
      expect(validador.limpiar('a', [1, 2])).toBeNull();
    });

    it('rechaza un objeto sin lista de flores', () => {
      expect(validador.limpiar('a', { nombre: 'x' })).toBeNull();
      expect(validador.limpiar('a', { flores: 'muchas' })).toBeNull();
    });
  });

  describe('límite de flores', () => {
    it('deja pasar exactamente 100 flores', () => {
      expect(validador.limpiar('a', { flores: rosas(100) })!.flores.length).toBe(100);
    });

    it('corta a 100 cuando llegan más', () => {
      expect(validador.limpiar('a', { flores: rosas(250) })!.flores.length).toBe(100);
    });

    it('descarta flores de tipo desconocido o que no son objetos', () => {
      const ramo = validador.limpiar('a', {
        flores: [{ t: 'rosa', c: 0 }, { t: 'cactus', c: 0 }, null, 'rosa', { c: 1 }],
      })!;
      expect(ramo.flores).toEqual([{ t: 'rosa', c: 0 }]);
    });

    it('corta a 100 ANTES de quitar las inválidas, como el prototipo', () => {
      const flores = [...rosas(99), { t: 'cactus', c: 0 }, ...rosas(10)];
      expect(validador.limpiar('a', { flores })!.flores.length).toBe(99);
    });
  });

  describe('enlaces', () => {
    it('guarda enlaces https', () => {
      const ramo = validador.limpiar('a', { flores: [{ t: 'rosa', c: 0, u: 'https://youtu.be/abc' }] })!;
      expect(ramo.flores[0].u).toBe('https://youtu.be/abc');
    });

    it('acepta HTTPS en mayúsculas', () => {
      const ramo = validador.limpiar('a', { flores: [{ t: 'rosa', c: 0, u: 'HTTPS://ejemplo.com' }] })!;
      expect(ramo.flores[0].u).toBe('HTTPS://ejemplo.com');
    });

    it('quita enlaces que no son https (http, javascript, data, ftp)', () => {
      const malos = [
        'http://ejemplo.com',
        'javascript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'ftp://ejemplo.com',
        ' https://con-espacio.com',
      ];
      const ramo = validador.limpiar('a', { flores: malos.map((u) => ({ t: 'rosa', c: 0, u })) })!;
      expect(ramo.flores.every((f) => f.u === undefined)).toBeTrue();
    });

    it('quita enlaces que no son texto', () => {
      const ramo = validador.limpiar('a', { flores: [{ t: 'rosa', c: 0, u: 123 }] })!;
      expect(ramo.flores[0].u).toBeUndefined();
    });

    it('corta los enlaces a 800 caracteres', () => {
      const largo = 'https://' + 'a'.repeat(2000);
      const ramo = validador.limpiar('a', { flores: [{ t: 'rosa', c: 0, u: largo }] })!;
      expect(ramo.flores[0].u!.length).toBe(800);
    });
  });

  describe('textos largos', () => {
    it('corta nombre a 50, nota a 300, autor a 40 y "qué es" a 60', () => {
      const ramo = validador.limpiar('a', {
        nombre: 'n'.repeat(80),
        nota: 'o'.repeat(500),
        autor: 'p'.repeat(90),
        flores: [{ t: 'rosa', c: 0, ti: 'q'.repeat(100) }],
      })!;
      expect(ramo.nombre.length).toBe(50);
      expect(ramo.nota.length).toBe(300);
      expect(ramo.autor.length).toBe(40);
      expect(ramo.flores[0].ti!.length).toBe(60);
    });

    it('no toca textos que ya están dentro del límite', () => {
      const ramo = validador.limpiar('a', { nombre: 'Para Luisa', nota: 'Te quiero', autor: 'Alejo', flores: [] })!;
      expect(ramo.nombre).toBe('Para Luisa');
      expect(ramo.nota).toBe('Te quiero');
      expect(ramo.autor).toBe('Alejo');
    });
  });

  describe('valores por defecto y rangos', () => {
    it('rellena lo que falta', () => {
      const ramo = validador.limpiar(7, { flores: [] })!;
      expect(ramo).toEqual({
        id: '7',
        nombre: 'Ramo sin nombre',
        nota: '',
        autor: '',
        envoltura: 'kraft',
        cinta: 0,
        semilla: 1,
        creado: 0,
        editado: 0,
        flores: [],
      });
    });

    it('cambia una envoltura desconocida por kraft y deja las válidas', () => {
      expect(validador.limpiar('a', { envoltura: 'plastico', flores: [] })!.envoltura).toBe('kraft');
      expect(validador.limpiar('a', { envoltura: 'vidrio', flores: [] })!.envoltura).toBe('vidrio');
    });

    it('deja la cinta entre 0 y 5', () => {
      expect(validador.limpiar('a', { cinta: 3, flores: [] })!.cinta).toBe(3);
      expect(validador.limpiar('a', { cinta: 8, flores: [] })!.cinta).toBe(2);
      expect(validador.limpiar('a', { cinta: -1, flores: [] })!.cinta).toBe(1);
      expect(validador.limpiar('a', { cinta: 'roja', flores: [] })!.cinta).toBe(0);
    });

    it('nunca deja la semilla en 0 y quita decimales', () => {
      expect(validador.limpiar('a', { semilla: 0, flores: [] })!.semilla).toBe(1);
      expect(validador.limpiar('a', { semilla: 42.9, flores: [] })!.semilla).toBe(42);
    });

    it('deja el color dentro de los que tiene el tipo', () => {
      // La rosa tiene 4 colores (0 a 3); el lirio solo 1 (0).
      const ramo = validador.limpiar('a', {
        flores: [{ t: 'rosa', c: 9 }, { t: 'rosa', c: -2 }, { t: 'lirio', c: 1 }],
      })!;
      expect(ramo.flores.map((f) => f.c)).toEqual([3, 0, 0]);
    });

    it('limita la posición a mano al lienzo de 400 × 560', () => {
      const ramo = validador.limpiar('a', { flores: [{ t: 'rosa', c: 0, x: -50, y: 9999 }] })!;
      expect(ramo.flores[0].x).toBe(0);
      expect(ramo.flores[0].y).toBe(560);
    });

    it('ignora la posición si falta x o y, o si no son números', () => {
      const ramo = validador.limpiar('a', {
        flores: [{ t: 'rosa', c: 0, x: 10 }, { t: 'rosa', c: 0, x: '10', y: '20' }],
      })!;
      expect(ramo.flores[0].x).toBeUndefined();
      expect(ramo.flores[1].x).toBeUndefined();
    });

    it('no copia campos extra que vengan en los datos', () => {
      const ramo = validador.limpiar('a', { flores: [{ t: 'rosa', c: 0, trampa: '<script>' }], otro: 1 })!;
      expect(Object.keys(ramo.flores[0])).toEqual(['t', 'c']);
      expect('otro' in ramo).toBeFalse();
    });
  });
});
