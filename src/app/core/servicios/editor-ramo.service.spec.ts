/**
 * editor-ramo.service.spec.ts
 * ---------------------------
 * Pruebas del cerebro del taller: agregar, quitar, deshacer, enlaces, etc.
 */
import { TestBed } from '@angular/core/testing';
import { Ramo } from '../modelos/ramo';
import { ERROR_ENLACE, EditorRamoService, normalizarEnlace } from './editor-ramo.service';

describe('normalizarEnlace', () => {
  it('le pone https:// si falta', () => {
    expect(normalizarEnlace('open.spotify.com/track/1')).toBe('https://open.spotify.com/track/1');
  });

  it('cambia http por https', () => {
    expect(normalizarEnlace('http://ejemplo.com/')).toBe('https://ejemplo.com/');
  });

  it('quita espacios alrededor', () => {
    expect(normalizarEnlace('  https://ejemplo.com  ')).toBe('https://ejemplo.com/');
  });

  it('rechaza lo que no es un enlace https con dominio', () => {
    expect(normalizarEnlace('hola')).toBeNull();
    expect(normalizarEnlace('javascript:alert(1)')).toBeNull();
    expect(normalizarEnlace('ftp://ejemplo.com')).toBeNull();
    expect(normalizarEnlace('https://localhost')).toBeNull();
  });
});

describe('EditorRamoService', () => {
  let editor: EditorRamoService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [EditorRamoService] });
    editor = TestBed.inject(EditorRamoService);
  });

  it('empieza con un ramo vacío firmado por Luisa', () => {
    expect(editor.cantidad()).toBe(0);
    expect(editor.ramo().autor).toBe('Luisa');
    expect(editor.editando()).toBeFalse();
    expect(editor.puedeDeshacer()).toBeFalse();
  });

  it('agrega flores con el color elegido en la paleta y deja seleccionada la nueva', () => {
    editor.elegirColorPaleta('rosa', 2);
    editor.agregarFlor('rosa');
    editor.agregarFlor('girasol');
    expect(editor.ramo().flores).toEqual([{ t: 'rosa', c: 2 }, { t: 'girasol', c: 0 }]);
    expect(editor.seleccionada()).toBe(1);
  });

  it('no deja pasar de 100 flores', () => {
    for (let i = 0; i < 100; i++) editor.agregarFlor('rosa');
    expect(editor.lleno()).toBeTrue();
    expect(editor.agregarFlor('rosa')).toBeFalse();
    expect(editor.cantidad()).toBe(100);
  });

  it('no agrega tipos que no existen', () => {
    expect(editor.agregarFlor('cactus')).toBeFalse();
  });

  it('deshacer vuelve atrás paso por paso', () => {
    editor.agregarFlor('rosa');
    editor.elegirEnvoltura('vidrio');
    editor.deshacer();
    expect(editor.ramo().envoltura).toBe('kraft');
    expect(editor.cantidad()).toBe(1);
    editor.deshacer();
    expect(editor.cantidad()).toBe(0);
    expect(editor.puedeDeshacer()).toBeFalse();
  });

  it('el historial guarda máximo 80 pasos', () => {
    for (let i = 0; i < 90; i++) editor.agregarFlor('rosa');
    for (let i = 0; i < 90; i++) editor.deshacer();
    // Los 10 primeros pasos se olvidaron: quedan 10 flores.
    expect(editor.cantidad()).toBe(10);
  });

  it('pone, arregla y quita enlaces de la flor elegida', () => {
    editor.agregarFlor('rosa');
    expect(editor.ponerEnlace('youtu.be/abc')).toBeNull();
    expect(editor.florSeleccionada()!.u).toBe('https://youtu.be/abc');
    expect(editor.ponerEnlace('esto no')).toBe(ERROR_ENLACE);
    expect(editor.florSeleccionada()!.u).toBe('https://youtu.be/abc');
    editor.ponerEnlace('   ');
    expect(editor.florSeleccionada()!.u).toBeUndefined();
  });

  it('el "qué es" se corta a 60 y vacío se quita', () => {
    editor.agregarFlor('rosa');
    editor.ponerQueEs('x'.repeat(100));
    expect(editor.florSeleccionada()!.ti!.length).toBe(60);
    editor.ponerQueEs('');
    expect('ti' in editor.florSeleccionada()!).toBeFalse();
  });

  it('mover una flor guarda su posición redondeada y se puede deshacer', () => {
    editor.agregarFlor('rosa');
    editor.moverFlor(0, 123.456, 200.04);
    expect(editor.ramo().flores[0]).toEqual({ t: 'rosa', c: 0, x: 123.5, y: 200 });
    editor.deshacer();
    expect(editor.ramo().flores[0].x).toBeUndefined();
  });

  it('reacomodar olvida las posiciones a mano y cambia la semilla', () => {
    editor.agregarFlor('rosa');
    editor.moverFlor(0, 100, 100);
    const semilla = editor.ramo().semilla;
    editor.reacomodar();
    expect(editor.ramo().flores[0].x).toBeUndefined();
    expect(editor.ramo().semilla).not.toBe(semilla);
  });

  it('vaciar y quitar flor', () => {
    editor.agregarFlor('rosa');
    editor.agregarFlor('lirio');
    editor.seleccionar(0);
    editor.quitarSeleccionada();
    expect(editor.ramo().flores.map((f) => f.t)).toEqual(['lirio']);
    editor.vaciar();
    expect(editor.cantidad()).toBe(0);
    expect(editor.seleccionada()).toBe(-1);
  });

  it('cambia el color de la flor elegida', () => {
    editor.agregarFlor('tulipan');
    editor.cambiarColorSeleccionada(3);
    expect(editor.florSeleccionada()!.c).toBe(3);
  });

  it('paraGuardar limpia textos, pone id y fechas', () => {
    editor.agregarFlor('rosa');
    editor.cambiarTexto('nombre', '   ');
    editor.cambiarTexto('nota', '  Hola  ');
    const r = editor.paraGuardar(5000);
    expect(r.nombre).toBe('Ramo sin nombre');
    expect(r.nota).toBe('Hola');
    expect(r.id).not.toBe('');
    expect(r.creado).toBe(5000);
    expect(r.editado).toBe(5000);
  });

  it('al editar un ramo existente conserva su id y su fecha de creación, y no cambia el original', () => {
    const original: Ramo = {
      id: 'abc', nombre: 'Viejo', nota: '', autor: 'Alejo', envoltura: 'seda', cinta: 2, semilla: 9,
      creado: 100, editado: 100, flores: [{ t: 'rosa', c: 1 }],
    };
    editor.iniciar(original);
    expect(editor.editando()).toBeTrue();
    editor.agregarFlor('lirio');
    const r = editor.paraGuardar(9000);
    expect(r.id).toBe('abc');
    expect(r.creado).toBe(100);
    expect(r.editado).toBe(9000);
    expect(original.flores.length).toBe(1);
  });
});
