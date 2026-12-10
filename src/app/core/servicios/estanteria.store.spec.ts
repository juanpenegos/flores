/**
 * estanteria.store.spec.ts
 * ------------------------
 * Pruebas del store. Se usa el repositorio en memoria: el store no debe
 * notar la diferencia (así se prueba también la inversión de dependencias).
 */
import { TestBed } from '@angular/core/testing';
import { RepositorioMemoria } from '../infraestructura/repositorio-memoria';
import { Ramo } from '../modelos/ramo';
import { EscritorRamos, LectorRamos, RepositorioRamos } from '../puertos/repositorio-ramos';
import { EstanteriaStore } from './estanteria.store';

/** Ramo mínimo de prueba. */
const ramo = (id: string, creado: number): Ramo => ({
  id,
  nombre: id,
  nota: '',
  autor: '',
  envoltura: 'kraft',
  cinta: 0,
  semilla: 1,
  creado,
  editado: creado,
  flores: [{ t: 'rosa', c: 0 }],
});

describe('EstanteriaStore', () => {
  let store: EstanteriaStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: RepositorioRamos, useClass: RepositorioMemoria },
        { provide: LectorRamos, useExisting: RepositorioRamos },
        { provide: EscritorRamos, useExisting: RepositorioRamos },
      ],
    });
    store = TestBed.inject(EstanteriaStore);
  });

  it('empieza cargando y vacío', () => {
    expect(store.cargando()).toBeTrue();
    expect(store.ramos()).toEqual([]);
  });

  it('al guardar, la lista se actualiza y deja de estar cargando', async () => {
    await store.guardar(ramo('b', 2));
    await store.guardar(ramo('a', 1));
    expect(store.cargando()).toBeFalse();
    expect(store.ramos().map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('al borrar, el ramo desaparece de la lista', async () => {
    await store.guardar(ramo('a', 1));
    await store.borrar('a');
    expect(store.ramos()).toEqual([]);
  });

  it('buscar encuentra por id', async () => {
    await store.guardar(ramo('a', 1));
    expect(store.buscar('a')?.nombre).toBe('a');
    expect(store.buscar('zzz')).toBeUndefined();
  });
});
