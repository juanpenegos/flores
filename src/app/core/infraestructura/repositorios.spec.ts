/**
 * repositorios.spec.ts
 * --------------------
 * Pruebas de los repositorios. La gracia: se corren LAS MISMAS pruebas para
 * todas las implementaciones. Si todas pasan, cualquiera puede reemplazar a
 * otra sin romper nada (principio de sustitución de Liskov).
 *
 * Al final hay pruebas propias de localStorage (compatibilidad con el prototipo)
 * y de IndexedDB (respaldo e importación).
 */
import { TestBed } from '@angular/core/testing';
import { Type } from '@angular/core';
import { Ramo } from '../modelos/ramo';
import { RepositorioRamos } from '../puertos/repositorio-ramos';
import { CLAVE_LOCAL_STORAGE, RepositorioLocalStorage } from './repositorio-local-storage';
import { RepositorioMemoria } from './repositorio-memoria';
import { deleteDB } from 'idb';
import { NOMBRE_BASE_DATOS, RepositorioIndexedDb } from './repositorio-indexed-db';

/**
 * Crea un ramo de prueba.
 * @param id id del ramo
 * @param creado fecha de creación (sirve para probar el orden)
 */
function ramo(id: string, creado: number): Ramo {
  return {
    id,
    nombre: `Ramo ${id}`,
    nota: '',
    autor: 'Alejo',
    envoltura: 'kraft',
    cinta: 0,
    semilla: 7,
    creado,
    editado: creado,
    flores: [{ t: 'rosa', c: 1, u: 'https://ejemplo.com', ti: 'Canción' }],
  };
}

/** Las implementaciones que deben cumplir el mismo contrato. */
const implementaciones: [string, Type<RepositorioRamos>][] = [
  ['RepositorioMemoria', RepositorioMemoria],
  ['RepositorioLocalStorage', RepositorioLocalStorage],
  ['RepositorioIndexedDb', RepositorioIndexedDb],
];

/** Deja el navegador de pruebas limpio: sin respaldo y sin base de datos. */
async function limpiarNavegador(): Promise<void> {
  localStorage.removeItem(CLAVE_LOCAL_STORAGE);
  await deleteDB(NOMBRE_BASE_DATOS);
}

for (const [nombre, clase] of implementaciones) {
  describe(`${nombre} (contrato de RepositorioRamos)`, () => {
    let repo: RepositorioRamos;

    beforeEach(async () => {
      await limpiarNavegador();
      TestBed.configureTestingModule({
        // RepositorioLocalStorage también se provee porque IndexedDB lo usa de respaldo.
        providers: [{ provide: RepositorioRamos, useClass: clase }, RepositorioLocalStorage],
      });
      repo = TestBed.inject(RepositorioRamos);
    });

    afterEach(() => limpiarNavegador());

    it('empieza vacío', async () => {
      expect(await repo.leerTodos()).toEqual([]);
    });

    it('guarda y vuelve a leer un ramo igualito', async () => {
      await repo.guardar(ramo('a', 1));
      expect(await repo.leerTodos()).toEqual([ramo('a', 1)]);
    });

    it('devuelve los ramos del más viejo al más nuevo', async () => {
      await repo.guardar(ramo('c', 30));
      await repo.guardar(ramo('a', 10));
      await repo.guardar(ramo('b', 20));
      expect((await repo.leerTodos()).map((r) => r.id)).toEqual(['a', 'b', 'c']);
    });

    it('guardar con un id existente reemplaza el ramo, no lo duplica', async () => {
      await repo.guardar(ramo('a', 1));
      await repo.guardar({ ...ramo('a', 1), nombre: 'Editado' });
      const todos = await repo.leerTodos();
      expect(todos.length).toBe(1);
      expect(todos[0].nombre).toBe('Editado');
    });

    it('borra solo el ramo indicado', async () => {
      await repo.guardar(ramo('a', 1));
      await repo.guardar(ramo('b', 2));
      await repo.borrar('a');
      expect((await repo.leerTodos()).map((r) => r.id)).toEqual(['b']);
    });

    it('borrar un id que no existe no hace nada', async () => {
      await repo.guardar(ramo('a', 1));
      await repo.borrar('no-existe');
      expect((await repo.leerTodos()).length).toBe(1);
    });

    it('cambiar lo leído no cambia lo guardado', async () => {
      await repo.guardar(ramo('a', 1));
      const leidos = await repo.leerTodos();
      leidos[0].nombre = 'Cambiado afuera';
      expect((await repo.leerTodos())[0].nombre).toBe('Ramo a');
    });
  });
}

describe('RepositorioLocalStorage (compatibilidad con el prototipo)', () => {
  let repo: RepositorioRamos;

  beforeEach(() => {
    localStorage.removeItem(CLAVE_LOCAL_STORAGE);
    TestBed.configureTestingModule({ providers: [{ provide: RepositorioRamos, useClass: RepositorioLocalStorage }] });
    repo = TestBed.inject(RepositorioRamos);
  });

  afterEach(() => localStorage.removeItem(CLAVE_LOCAL_STORAGE));

  it('usa la clave estanteria-ramos-v1 del prototipo', async () => {
    await repo.guardar(ramo('a', 1));
    expect(JSON.parse(localStorage.getItem('estanteria-ramos-v1')!)[0].id).toBe('a');
  });

  it('lee ramos guardados por el prototipo y los valida', async () => {
    localStorage.setItem(
      CLAVE_LOCAL_STORAGE,
      JSON.stringify([
        { id: 'viejo', nombre: 'Del prototipo', flores: [{ t: 'rosa', c: 0, u: 'javascript:alert(1)' }] },
        { id: 'roto' }, // sin flores: se descarta
      ]),
    );
    const todos = await repo.leerTodos();
    expect(todos.length).toBe(1);
    expect(todos[0].nombre).toBe('Del prototipo');
    expect(todos[0].flores[0].u).toBeUndefined();
  });

  it('si lo guardado está dañado, devuelve la lista vacía sin romperse', async () => {
    localStorage.setItem(CLAVE_LOCAL_STORAGE, '{esto no es json');
    expect(await repo.leerTodos()).toEqual([]);
    localStorage.setItem(CLAVE_LOCAL_STORAGE, '{"no":"es una lista"}');
    expect(await repo.leerTodos()).toEqual([]);
  });
});

describe('RepositorioIndexedDb (respaldo en localStorage)', () => {
  let repo: RepositorioRamos;

  beforeEach(async () => {
    await limpiarNavegador();
    TestBed.configureTestingModule({
      providers: [{ provide: RepositorioRamos, useClass: RepositorioIndexedDb }, RepositorioLocalStorage],
    });
    repo = TestBed.inject(RepositorioRamos);
  });

  afterEach(() => limpiarNavegador());

  it('copia cada cambio al respaldo de localStorage', async () => {
    await repo.guardar(ramo('a', 1));
    await repo.guardar(ramo('b', 2));
    await repo.borrar('a');
    const respaldo = JSON.parse(localStorage.getItem(CLAVE_LOCAL_STORAGE)!);
    expect(respaldo.map((r: Ramo) => r.id)).toEqual(['b']);
  });

  it('si IndexedDB está vacío, importa solos los ramos del respaldo (los del prototipo)', async () => {
    localStorage.setItem(CLAVE_LOCAL_STORAGE, JSON.stringify([ramo('viejo', 5)]));
    expect((await repo.leerTodos()).map((r) => r.id)).toEqual(['viejo']);
    // Ya quedaron en IndexedDB: aunque se borre el respaldo, siguen ahí.
    localStorage.removeItem(CLAVE_LOCAL_STORAGE);
    expect((await repo.leerTodos()).map((r) => r.id)).toEqual(['viejo']);
  });

  it('si IndexedDB ya tiene ramos, no mezcla los del respaldo', async () => {
    await repo.guardar(ramo('nuevo', 9));
    localStorage.setItem(CLAVE_LOCAL_STORAGE, JSON.stringify([ramo('otro', 1)]));
    expect((await repo.leerTodos()).map((r) => r.id)).toEqual(['nuevo']);
  });
});
