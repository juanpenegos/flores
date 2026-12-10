/**
 * compartir-y-archivo.spec.ts
 * ---------------------------
 * Pruebas de compartir por enlace y de los archivos de ramos. Se usa el
 * repositorio en memoria para no tocar el navegador.
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Ramo } from '../modelos/ramo';
import { CompartirEnlaceComprimido } from '../infraestructura/compartir-enlace-comprimido';
import { RepositorioMemoria } from '../infraestructura/repositorio-memoria';
import { CompartirRamos } from '../puertos/compartir-ramos';
import { EscritorRamos, LectorRamos, RepositorioRamos } from '../puertos/repositorio-ramos';
import { ArchivoRamosService } from './archivo-ramos.service';
import { CompartirRamoService, LARGO_MAXIMO_ENLACE } from './compartir-ramo.service';
import { EstanteriaStore } from './estanteria.store';

/** Un pedazo de texto al azar, como el código de una canción (no se comprime bien, igual que los reales). */
function textoAlAzar(): string {
  return Array.from({ length: 8 }, () => Math.random().toString(36).slice(2)).join('');
}

/**
 * Un ramo de prueba.
 * @param id su id
 * @param enlaces cuántas flores con enlace lleva
 */
function ramo(id: string, enlaces = 1): Ramo {
  return {
    id,
    nombre: `Ramo ${id}`,
    nota: 'Con cariño',
    autor: 'Luisa',
    envoltura: 'seda',
    cinta: 2,
    semilla: 42,
    creado: 1000,
    editado: 1000,
    flores: Array.from({ length: Math.max(1, enlaces) }, (_, i) => ({
      t: 'rosa',
      c: 0,
      ...(i < enlaces ? { u: `https://open.spotify.com/track/${i}-${textoAlAzar()}`, ti: 'Canción' } : {}),
    })),
  };
}

describe('Compartir y archivos de ramos', () => {
  let compartir: CompartirRamoService;
  let archivo: ArchivoRamosService;
  let estanteria: EstanteriaStore;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: RepositorioRamos, useClass: RepositorioMemoria },
        { provide: LectorRamos, useExisting: RepositorioRamos },
        { provide: EscritorRamos, useExisting: RepositorioRamos },
        { provide: CompartirRamos, useClass: CompartirEnlaceComprimido },
      ],
    });
    compartir = TestBed.inject(CompartirRamoService);
    archivo = TestBed.inject(ArchivoRamosService);
    estanteria = TestBed.inject(EstanteriaStore);
    await estanteria.cargar();
  });

  describe('enlace', () => {
    it('lleva a #/recibir y el ramo vuelve igualito', () => {
      const original = ramo('a', 3);
      const enlace = compartir.enlaceDe(original);
      expect(enlace).toContain('#/recibir?r=');
      expect(enlace).not.toContain('+'); // el router de Angular lo leería como espacio
      const r = decodeURIComponent(enlace.split('?r=')[1]);
      expect(compartir.leer(r)).toEqual(original);
    });

    it('el router de Angular entrega el ramo sano', () => {
      const original = ramo('a', 5);
      const enlace = compartir.enlaceDe(original);
      const arbol = TestBed.inject(Router).parseUrl(enlace.split('#')[1]);
      expect(compartir.leer(arbol.queryParams['r'])).toEqual(original);
    });

    it('un enlace dañado o cortado no da ramo (y no rompe nada)', () => {
      const r = decodeURIComponent(compartir.enlaceDe(ramo('a')).split('?r=')[1]);
      expect(compartir.leer('esto-no-es-un-ramo')).toBeNull();
      expect(compartir.leer(r.slice(0, r.length / 2))).toBeNull();
    });

    it('valida lo recibido: un enlace peligroso en una flor se descarta', () => {
      const malo = { ...ramo('a'), flores: [{ t: 'rosa', c: 0, u: 'javascript:alert(1)' }] };
      const r = TestBed.inject(CompartirRamos).empacar(malo as Ramo);
      expect(compartir.leer(r)!.flores[0].u).toBeUndefined();
    });

    it('avisa cuando el enlace pasa del máximo', async () => {
      const enorme = ramo('a', 100);
      expect(compartir.enlaceDe(enorme).length).toBeGreaterThan(LARGO_MAXIMO_ENLACE);
      expect(await compartir.compartir(enorme)).toBe('muy-largo');
    });

    it('al guardar un ramo recibido que ya existe, le pone un id nuevo', async () => {
      await estanteria.guardar(ramo('a'));
      const id = await compartir.guardarRecibido({ ...ramo('a'), nombre: 'Otra vez' });
      expect(id).not.toBe('a');
      expect(estanteria.ramos().length).toBe(2);
      expect(estanteria.buscar('a')!.nombre).toBe('Ramo a'); // el viejo no se pisó
    });

    it('un ramo recibido nuevo conserva su id y queda de último', async () => {
      await estanteria.guardar({ ...ramo('viejo'), creado: 5000 });
      const id = await compartir.guardarRecibido(ramo('b'));
      expect(id).toBe('b');
      expect(estanteria.ramos().at(-1)!.id).toBe('b');
    });
  });

  describe('archivo', () => {
    it('lee el formato propio y también una lista suelta', () => {
      const ramos = [ramo('a'), ramo('b')];
      expect(archivo.leerTexto(JSON.stringify({ app: 'lirios-y-flores', version: 1, ramos }))).toEqual(ramos);
      expect(archivo.leerTexto(JSON.stringify(ramos))).toEqual(ramos);
    });

    it('rechaza archivos que no son de ramos', () => {
      expect(archivo.leerTexto('hola')).toBeNull();
      expect(archivo.leerTexto('{"otra":"cosa"}')).toBeNull();
      expect(archivo.leerTexto('[{"id":"roto"}]')).toEqual([]);
    });

    it('al cargar suma solo los que faltan y no borra nada', async () => {
      await estanteria.guardar(ramo('a'));
      const contenido = JSON.stringify({ ramos: [ramo('a'), ramo('b'), ramo('c'), ramo('c')] });
      const resultado = await archivo.cargar(new File([contenido], 'ramos.json'));
      expect(resultado).toEqual({ valido: true, agregados: 2, repetidos: 2 });
      expect(estanteria.ramos().map((r) => r.id).sort()).toEqual(['a', 'b', 'c']);
    });

    it('un archivo inválido no cambia nada', async () => {
      await estanteria.guardar(ramo('a'));
      expect((await archivo.cargar(new File(['no es json'], 'x.json'))).valido).toBeFalse();
      expect(estanteria.ramos().length).toBe(1);
    });
  });
});
