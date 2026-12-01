
import {
  actualizarAsignatura,
  crearAsignatura,
  eliminarAsignatura,
  obtenerAsignaturaPorId,
  obtenerAsignaturas,
} from '../../servicios/servicio-asignaturas.js';
import { normalizarTexto, pluralizar } from '../../utilidades/formato.js';
import { ErrorValidacion } from '../../utilidades/validaciones.js';
import { notificar } from '../compartidos/contenedor-notificaciones.js';
import { confirmar } from '../compartidos/dialogo-confirmacion.js';
import './formulario-asignatura.js';
import './tabla-asignaturas.js';

class VistaAsignaturas extends HTMLElement {
  #formulario;
  #tabla;
  #contador;
  #termino = '';

  connectedCallback() {
    this.innerHTML = `
      <div class="encabezado-vista">
        <div>
          <h1 class="encabezado-vista__titulo">Gestión de asignaturas</h1>
          <p class="encabezado-vista__descripcion">
            Crea, actualiza y elimina las asignaturas con las que se categorizan los exámenes.
          </p>
        </div>
      </div>

      <div class="rejilla-admin">
        <div class="rejilla-admin__lateral">
          <formulario-asignatura></formulario-asignatura>
        </div>

        <section class="tarjeta tarjeta--tabla" aria-labelledby="titulo-tabla-asignaturas">
          <div class="tarjeta__encabezado">
            <div>
              <h2 class="tarjeta__titulo" id="titulo-tabla-asignaturas">Asignaturas registradas</h2>
              <p class="tarjeta__subtitulo" data-ref="contador" aria-live="polite"></p>
            </div>
            <campo-busqueda class="buscador-tabla" etiqueta="Buscar asignaturas"
              placeholder="Código o nombre…"></campo-busqueda>
          </div>
          <tabla-asignaturas></tabla-asignaturas>
        </section>
      </div>`;

    this.#formulario = this.querySelector('formulario-asignatura');
    this.#tabla = this.querySelector('tabla-asignaturas');
    this.#contador = this.querySelector('.tarjeta--tabla [data-ref="contador"]');

    this.addEventListener('guardar-asignatura', this.#alGuardar);
    this.addEventListener('editar-asignatura', this.#alEditar);
    this.addEventListener('eliminar-asignatura', this.#alEliminar);
    this.addEventListener('buscar', this.#alBuscar);

    this.#refrescar();
  }

  /** Vuelve a leer las asignaturas, aplica la búsqueda y actualiza tabla y contador. */
  #refrescar() {
    const todas = obtenerAsignaturas();
    const termino = normalizarTexto(this.#termino);
    const visibles = termino
      ? todas.filter((a) => [a.codigo, a.nombre].some((valor) => normalizarTexto(valor).includes(termino)))
      : todas;

    this.#tabla.hayBusqueda = termino !== '';
    this.#tabla.asignaturas = visibles;
    this.#contador.textContent = termino
      ? `Mostrando ${visibles.length} de ${pluralizar(todas.length, 'asignatura')}`
      : pluralizar(todas.length, 'asignatura registrada', 'asignaturas registradas');
  }

  #alGuardar = (evento) => {
    const { datos, id } = evento.detail;
    this.#formulario.cargando = true;
    try {
      const asignatura = id ? actualizarAsignatura(id, datos) : crearAsignatura(datos);
      notificar(id ? `Se actualizó ${asignatura.nombre}.` : `Asignatura ${asignatura.nombre} creada.`, { tipo: 'exito' });
      this.#formulario.reiniciar();
      this.#refrescar();
      this.#tabla.resaltar(asignatura.id);
    } catch (error) {
      if (error instanceof ErrorValidacion) this.#formulario.mostrarErrores(error.errores);
      notificar(error.message || 'No se pudo guardar la asignatura.', { tipo: 'error' });
    } finally {
      this.#formulario.cargando = false;
    }
  };

  #alEditar = (evento) => {
    const asignatura = obtenerAsignaturaPorId(evento.detail.id);
    if (!asignatura) {
      notificar('Esa asignatura ya no existe.', { tipo: 'error' });
      this.#refrescar();
      return;
    }
    this.#formulario.editar(asignatura);
  };

  #alEliminar = async (evento) => {
    const asignatura = obtenerAsignaturaPorId(evento.detail.id);
    if (!asignatura) return;

    const acepto = await confirmar({
      titulo: `¿Eliminar ${asignatura.nombre}?`,
      mensaje: 'Esta acción no se puede deshacer.',
      textoConfirmar: 'Eliminar asignatura',
    });
    if (!acepto) return;

    try {
      eliminarAsignatura(asignatura.id);
      if (this.#formulario.idEditando === asignatura.id) this.#formulario.reiniciar();
      notificar(`Se eliminó ${asignatura.nombre}.`, { tipo: 'exito' });
      this.#refrescar();
    } catch (error) {
      notificar(error.message, { tipo: 'error' });
    }
  };

  #alBuscar = (evento) => {
    this.#termino = evento.detail.termino;
    this.#refrescar();
  };
}

customElements.define('vista-asignaturas', VistaAsignaturas);
