/**
 * visor-ramo.ts
 * -------------
 * Organismo: el panel oscuro que se abre al tocar un ramo del carrito.
 * Muestra el ramo grande (sus flores con enlace laten y se pueden tocar),
 * la tarjeta con el nombre, la notita, quién lo hizo y la fecha, y la lista
 * de enlaces. Tiene botones para editar y para borrar (pidiendo confirmación).
 *
 * No guarda ni borra nada por sí mismo: solo AVISA a la página con outputs.
 */
import { ChangeDetectionStrategy, Component, afterNextRender, booleanAttribute, computed, input, output, signal, viewChild } from '@angular/core';
import { MAPA_TIPOS_FLOR } from '../../../core/catalogos/tipos-flor';
import { Ramo } from '../../../core/modelos/ramo';
import { dominioDe, fechaLarga } from '../../../core/servicios/formato';
import { Boton } from '../../atomos/boton/boton';
import { PuntoColor } from '../../atomos/punto-color/punto-color';
import { LienzoRamo } from '../lienzo-ramo/lienzo-ramo';

/** Un enlace de la lista, listo para mostrar. */
interface EnlaceVisible {
  /** Nombre del tipo de flor, por ejemplo "Rosa". */
  tipo: string;
  /** Color de la flor. */
  color: string;
  /** Dirección del enlace. */
  url: string;
  /** Texto que se ve: el "qué es" o, si no hay, el dominio. */
  texto: string;
}

/** Panel para ver un ramo. */
@Component({
  selector: 'app-visor-ramo',
  imports: [Boton, PuntoColor, LienzoRamo],
  templateUrl: './visor-ramo.html',
  styleUrl: './visor-ramo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisorRamo {
  /** El ramo a mostrar. */
  readonly ramo = input.required<Ramo>();
  /**
   * true si el ramo llegó por un enlace compartido y todavía no está
   * guardado: en vez de Editar/Compartir/Borrar muestra
   * "Guardar en mi carrito" y "No, gracias".
   */
  readonly recibido = input(false, { transform: booleanAttribute });
  /** true si el enlace para compartir quedó muy largo: se ofrece mandarlo como archivo. */
  readonly enlaceLargo = input(false);
  /** true mientras se guarda un ramo recibido. */
  readonly guardando = input(false);

  /** Avisa que hay que cerrar el visor. */
  readonly cerrar = output<void>();
  /** Avisa que se quiere editar este ramo. */
  readonly editar = output<void>();
  /** Avisa que se confirmó borrar este ramo. */
  readonly borrar = output<void>();
  /** Avisa que se quiere compartir este ramo por enlace. */
  readonly compartir = output<void>();
  /** Avisa que se quiere descargar este ramo como archivo (cuando el enlace es muy largo). */
  readonly descargarArchivo = output<void>();
  /** Avisa que se quiere guardar el ramo recibido. */
  readonly aceptar = output<void>();

  /** true mientras se muestra la pregunta "¿Seguro que quieres quitar…?". */
  protected readonly confirmando = signal(false);

  /** Botón Cerrar, para darle el foco al abrir (así Enter/Esc funcionan de una). */
  private readonly botonCerrar = viewChild.required<Boton>('botonCerrar');

  /** Línea de firma: "Hecho por Luisa · 10 de diciembre de 2026". */
  protected readonly firma = computed(() => {
    const r = this.ramo();
    return [r.autor ? `Hecho por ${r.autor}` : '', fechaLarga(r.creado)].filter(Boolean).join(' · ');
  });

  /** Solo las flores que tienen enlace, con su tipo y color. */
  protected readonly enlaces = computed<EnlaceVisible[]>(() =>
    this.ramo()
      .flores.filter((f) => f.u)
      .map((f) => {
        const tipo = MAPA_TIPOS_FLOR.get(f.t);
        return {
          tipo: tipo?.nombre ?? f.t,
          color: tipo?.colores[f.c]?.hex ?? '#ccc',
          url: f.u!,
          texto: f.ti || dominioDe(f.u),
        };
      }),
  );

  /** Frase de ayuda debajo del ramo. */
  protected readonly pista = computed(() =>
    this.enlaces().length ? 'Toca una flor que late para abrir lo que guarda' : 'Este ramo todavía no guarda enlaces',
  );

  constructor() {
    // Apenas se dibuja el visor, el foco va al botón Cerrar (accesibilidad).
    afterNextRender(() => this.botonCerrar().enfocar());
  }

  /**
   * Clic en el fondo oscuro (fuera del ramo y de la tarjeta): cierra el visor.
   * @param evento el clic
   */
  protected alHacerClicFondo(evento: MouseEvent): void {
    // currentTarget es donde está el (click); target es lo que se tocó de verdad.
    // Si son iguales, o se tocó la "hoja" vacía, el clic fue en el fondo.
    const tocado = evento.target as Element;
    if (tocado === evento.currentTarget || tocado.classList.contains('hoja')) {
      this.cerrar.emit();
    }
  }
}
