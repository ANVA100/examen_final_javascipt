
import { LIMITES } from '../../config/constantes.js';
import { crearEsquemaAsignatura } from '../../servicios/servicio-asignaturas.js';
import {
  activarLimpiezaAutomatica,
  limpiarErrores,
  mostrarErrores,
  obtenerDatosFormulario,
  ponerBotonCargando,
} from '../../utilidades/formularios.js';
import { icono } from '../../utilidades/iconos.js';
import { validar } from '../../utilidades/validaciones.js';

const TEXTOS = Object.freeze({
  crear: {
    titulo: 'Nueva asignatura',
    subtitulo: 'Completa los datos para registrar la asignatura.',
    boton: 'Crear asignatura',
    icono: 'mas',
  },
  editar: {
    titulo: 'Editar asignatura',
    subtitulo: 'Modifica los datos y guarda los cambios.',
    boton: 'Guardar cambios',
    icono: 'check',
  },
});

class FormularioAsignatura extends HTMLElement {
  #formulario;
  #idEditando = null;

  connectedCallback() {
    this.#renderizar();
    this.#formulario = this.querySelector('form');
    this.#formulario.addEventListener('submit', this.#alEnviar);
    this.querySelector('[data-accion="cancelar"]').addEventListener('click', this.#alCancelar);
    activarLimpiezaAutomatica(this.#formulario);
    this.#aplicarModo();
  }

  get idEditando() {
    return this.#idEditando;
  }

  set cargando(valor) {
    ponerBotonCargando(this.#formulario.querySelector('[type="submit"]'), valor);
  }

  /** Carga una asignatura en el formulario para editarla. */
  editar(asignatura) {
    this.#idEditando = asignatura.id;
    const campos = this.#formulario.elements;
    campos.codigo.value = asignatura.codigo;
    campos.nombre.value = asignatura.nombre;
    campos.descripcion.value = asignatura.descripcion;
    campos.creditos.value = asignatura.creditos;
    limpiarErrores(this.#formulario);
    this.#aplicarModo();

    this.scrollIntoView({ behavior: 'smooth', block: 'start' });
    campos.nombre.focus({ preventScroll: true });
  }

  reiniciar() {
    this.#idEditando = null;
    this.#formulario.reset();
    limpiarErrores(this.#formulario);
    this.#aplicarModo();
  }

  mostrarErrores(errores) {
    mostrarErrores(this.#formulario, errores);
  }

  #renderizar() {
    const { CODIGO_ASIGNATURA, NOMBRE_ASIGNATURA, DESCRIPCION_ASIGNATURA, CREDITOS } = LIMITES;
    const obligatorio = '<span class="campo__obligatorio" aria-hidden="true">*</span>';

    this.innerHTML = `
      <form class="tarjeta formulario formulario-tarjeta" novalidate aria-labelledby="titulo-formulario-asignatura">
        <div class="formulario-tarjeta__encabezado">
          <span class="formulario-tarjeta__icono" data-ref="icono"></span>
          <div>
            <h2 class="tarjeta__titulo" id="titulo-formulario-asignatura" data-ref="titulo"></h2>
            <p class="tarjeta__subtitulo" data-ref="subtitulo"></p>
          </div>
        </div>

        <div class="formulario__fila formulario__fila--compacta">
          <div class="campo">
            <label class="campo__etiqueta" for="asignatura-codigo">Código ${obligatorio}</label>
            <input class="campo__entrada campo__entrada--mayusculas" id="asignatura-codigo" name="codigo" type="text"
              autocomplete="off" maxlength="${CODIGO_ASIGNATURA.MAX}" placeholder="Ej: MAT-01" required
              aria-describedby="asignatura-codigo-error">
            <p class="campo__error" id="asignatura-codigo-error"></p>
          </div>

          <div class="campo">
            <label class="campo__etiqueta" for="asignatura-creditos">Créditos ${obligatorio}</label>
            <input class="campo__entrada" id="asignatura-creditos" name="creditos" type="number" inputmode="numeric"
              min="${CREDITOS.MIN}" max="${CREDITOS.MAX}" step="1" placeholder="3" required
              aria-describedby="asignatura-creditos-error">
            <p class="campo__error" id="asignatura-creditos-error"></p>
          </div>
        </div>

        <div class="campo">
          <label class="campo__etiqueta" for="asignatura-nombre">Nombre ${obligatorio}</label>
          <input class="campo__entrada" id="asignatura-nombre" name="nombre" type="text" autocomplete="off"
            maxlength="${NOMBRE_ASIGNATURA.MAX}" placeholder="Ej: Matemáticas" required
            aria-describedby="asignatura-nombre-error">
          <p class="campo__error" id="asignatura-nombre-error"></p>
        </div>

        <div class="campo">
          <label class="campo__etiqueta" for="asignatura-descripcion">Descripción ${obligatorio}</label>
          <textarea class="campo__entrada" id="asignatura-descripcion" name="descripcion" rows="3"
            maxlength="${DESCRIPCION_ASIGNATURA.MAX}" placeholder="¿Qué temas abarca la asignatura?" required
            aria-describedby="asignatura-descripcion-error"></textarea>
          <p class="campo__error" id="asignatura-descripcion-error"></p>
        </div>

        <div class="formulario__acciones">
          <button type="button" class="btn btn--fantasma" data-accion="cancelar">Cancelar edición</button>
          <button type="submit" class="btn btn--primario" data-ref="boton-guardar"></button>
        </div>
      </form>`;
  }

  /** Cambia textos, ícono y estilos según se esté creando o editando. */
  #aplicarModo() {
    const esEdicion = this.#idEditando !== null;
    const textos = esEdicion ? TEXTOS.editar : TEXTOS.crear;
    const ref = (nombre) => this.querySelector(`[data-ref="${nombre}"]`);

    ref('titulo').textContent = textos.titulo;
    ref('subtitulo').textContent = textos.subtitulo;
    ref('icono').innerHTML = icono(esEdicion ? 'editar' : 'lista');
    ref('boton-guardar').innerHTML = `${icono(textos.icono)} ${textos.boton}`;
    this.querySelector('[data-accion="cancelar"]').hidden = !esEdicion;
    this.#formulario.classList.toggle('formulario-tarjeta--editando', esEdicion);
  }

  #alEnviar = (evento) => {
    evento.preventDefault();
    const datos = obtenerDatosFormulario(this.#formulario);
    const { esValido, errores } = validar(datos, crearEsquemaAsignatura());
    if (!esValido) {
      mostrarErrores(this.#formulario, errores);
      return;
    }
    this.dispatchEvent(
      new CustomEvent('guardar-asignatura', { detail: { datos, id: this.#idEditando }, bubbles: true })
    );
  };

  #alCancelar = () => {
    this.reiniciar();
    this.dispatchEvent(new CustomEvent('cancelar-edicion', { bubbles: true }));
  };
}

customElements.define('formulario-asignatura', FormularioAsignatura);
