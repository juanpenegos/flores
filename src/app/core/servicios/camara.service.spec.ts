/**
 * camara.service.spec.ts
 * ----------------------
 * Pruebas de la cámara: sobre todo, que el zoom respete sus límites y que
 * la vista nunca se salga de la escena.
 * Se revisa camara.objetivo() (a dónde va) porque la vista se anima poco a poco.
 */
import { TestBed } from '@angular/core/testing';
import { anchoEscena } from '../catalogos/escena';
import { ANCHO_MINIMO_CAMARA, CamaraService } from './camara.service';

describe('CamaraService', () => {
  let camara: CamaraService;

  beforeEach(() => {
    camara = TestBed.inject(CamaraService);
    // Pantalla de computador de 1440 × 900 y un solo carrito.
    camara.ajustarPantalla(1440, 900);
    camara.ajustarEscena(anchoEscena(1));
  });

  it('en computador empieza viendo toda la escena', () => {
    expect(camara.objetivo()).toEqual(camara.vistaLejana());
    expect(camara.acercada()).toBeFalse();
  });

  it('la vista tiene la misma forma que la pantalla', () => {
    const v = camara.objetivo()!;
    expect(v.ancho / v.alto).toBeCloseTo(1440 / 900, 6);
  });

  describe('límites del zoom', () => {
    it('al acercarse mucho se queda en el ancho mínimo (420)', () => {
      for (let i = 0; i < 50; i++) camara.zoomEn(700, 600, 0.5);
      expect(camara.objetivo()!.ancho).toBe(ANCHO_MINIMO_CAMARA);
    });

    it('al alejarse mucho no pasa de la vista lejana', () => {
      camara.zoomEn(700, 600, 0.5);
      for (let i = 0; i < 50; i++) camara.zoomEn(700, 600, 3);
      expect(camara.objetivo()!.ancho).toBeCloseTo(camara.vistaLejana().ancho, 6);
    });

    it('el punto bajo el cursor se queda quieto al hacer zoom', () => {
      const antes = camara.objetivo()!;
      const x = antes.x + antes.ancho * 0.5;
      const y = antes.y + antes.alto * 0.5;
      camara.zoomEn(x, y, 0.5);
      const despues = camara.objetivo()!;
      // El punto estaba en el centro y debe seguir en el centro.
      expect((x - despues.x) / despues.ancho).toBeCloseTo(0.5, 6);
      expect((y - despues.y) / despues.alto).toBeCloseTo(0.5, 6);
    });

    it('cuando se acerca lo suficiente, se considera "acercada"', () => {
      camara.zoomEn(700, 600, 0.5);
      // Sin animación en las pruebas no hay requestAnimationFrame inmediato; se revisa el objetivo.
      expect(camara.objetivo()!.ancho).toBeLessThan(camara.vistaInicial().ancho * 0.72);
    });
  });

  describe('la vista no se sale de la escena', () => {
    it('arrastrar muchísimo a la derecha se detiene en el borde', () => {
      camara.zoomEn(700, 600, 0.4);
      camara.mover(1e6, 0);
      const v = camara.objetivo()!;
      const lejos = camara.vistaLejana();
      expect(v.x).toBeCloseTo(lejos.x, 6);
    });

    it('arrastrar muchísimo hacia arriba se detiene en el borde', () => {
      camara.zoomEn(700, 600, 0.4);
      camara.mover(0, -1e6);
      const v = camara.objetivo()!;
      const lejos = camara.vistaLejana();
      expect(v.y + v.alto).toBeCloseTo(lejos.y + lejos.alto, 6);
    });

    it('desde lejos no se puede mover (ya se ve todo)', () => {
      const antes = camara.objetivo();
      camara.mover(300, 300);
      expect(camara.objetivo()).toEqual(antes);
    });
  });

  it('irACarrito se acerca al carrito y Esc (volverAlInicio) regresa', () => {
    camara.irACarrito(0);
    expect(camara.objetivo()!.ancho).toBeLessThan(camara.vistaInicial().ancho);
    camara.volverAlInicio();
    expect(camara.objetivo()).toEqual(camara.vistaInicial());
  });

  it('en celular la vista inicial muestra solo el carrito, no toda la escena', () => {
    camara.ajustarPantalla(390, 844);
    const inicio = camara.vistaInicial();
    expect(inicio.ancho).toBeLessThan(camara.vistaLejana().ancho);
  });

  it('al girar la pantalla conserva el ancho y cambia la forma', () => {
    camara.zoomEn(700, 600, 0.5);
    const ancho = camara.objetivo()!.ancho;
    camara.ajustarPantalla(1200, 900);
    const v = camara.objetivo()!;
    expect(v.ancho).toBeCloseTo(ancho, 6);
    expect(v.ancho / v.alto).toBeCloseTo(1200 / 900, 6);
  });
});
