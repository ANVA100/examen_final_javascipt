
import { escaparHTML } from '../../utilidades/dom.js';
import { icono } from '../../utilidades/iconos.js';

class TablaAsignaturas extends HTMLElement {
  #asignaturas = [];
  hayBusqueda = false;

  connectedCallback() {
    this.addEventListener('click', this.#alHacerClic);
    this.#renderizar();
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#alHacerClic);
  }

  set asignaturas(lista) {
    this.#asignaturas = lista;
    if (this.isConnected) this.#renderizar();
  }

  get asignaturas() {
    return this.#asignaturas;
  }

  resaltar(id) {
    const fila = this.querySelector(`tr[data-id="${CSS.escape(id)}"]`);
    if (!fila) return;
    fila.classList.remove('escalonado');
    fila.classList.add('animar-destello');
    fila.addEventListener('animationend', () => fila.classList.remove('animar-destello'), { once: true });
  }

  #renderizarFila(asignatura, indice) {
    const nombre = escaparHTML(asignatura.nombre);
    return `
      <tr data-id="${escaparHTML(asignatura.id)}" class="escalonado" style="--indice: ${Math.min(indice, 10)}">
        <td data-etiqueta="Asignatura">
          <div class="celda-examen">
            <span class="codigo">${escaparHTML(asignatura.codigo)}</span>
            <span class="celda-examen__titulo">${nombre}</span>
            <span class="celda-examen__descripcion">${escaparHTML(asignatura.descripcion)}</span>
          </div>
        </td>
        <td data-etiqueta="Créditos">${asignatura.creditos}</td>
        <td class="columna-acciones">
          <div class="tabla__acciones">
            <button type="button" class="btn btn--fantasma btn--icono" data-accion="editar"
              aria-label="Editar ${nombre}" title="Editar">${icono('editar')}</button>
            <button type="button" class="btn btn--peligro-fantasma btn--icono" data-accion="eliminar"
              aria-label="Eliminar ${nombre}" title="Eliminar">${icono('eliminar')}</button>
          </div>
        </td>
      </tr>`;
  }

  #renderizar() {
    if (this.#asignaturas.length === 0) {
      this.innerHTML = this.hayBusqueda
        ? `<estado-vacio icono="buscar" titulo="Sin resultados"
             mensaje="Ninguna asignatura coincide con la búsqueda."></estado-vacio>`
        : `<estado-vacio icono="lista" titulo="Aún no hay asignaturas"
             mensaje="Crea la primera con el formulario."></estado-vacio>`;
      return;
    }

    this.innerHTML = `
      <div class="tabla-contenedor">
        <table class="tabla tabla--responsiva">
          <caption class="sr-only">Asignaturas registradas</caption>
          <thead>
            <tr>
              <th scope="col">Asignatura</th>
              <th scope="col">Créditos</th>
              <th scope="col" class="columna-acciones">Acciones</th>
            </tr>
          </thead>
          <tbody>${this.#asignaturas.map((a, i) => this.#renderizarFila(a, i)).join('')}</tbody>
        </table>
      </div>`;
  }

  #alHacerClic = (evento) => {
    const boton = evento.target.closest('[data-accion]');
    const fila = boton?.closest('tr[data-id]');
    if (!boton || !fila || boton.disabled) return;
    const nombreEvento = boton.dataset.accion === 'editar' ? 'editar-asignatura' : 'eliminar-asignatura';
    this.dispatchEvent(new CustomEvent(nombreEvento, { detail: { id: fila.dataset.id }, bubbles: true }));
  };
}

customElements.define('tabla-asignaturas', TablaAsignaturas);
