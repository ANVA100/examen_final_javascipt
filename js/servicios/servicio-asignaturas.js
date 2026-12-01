
import { CLAVES_ALMACENAMIENTO, LIMITES } from '../config/constantes.js';
import { ErrorValidacion, reglas, validar } from '../utilidades/validaciones.js';
import { crearColeccion } from './coleccion.js';

const asignaturas = crearColeccion(CLAVES_ALMACENAMIENTO.ASIGNATURAS);
// Solo lectura: para saber si una asignatura está en uso antes de eliminarla
const examenes = crearColeccion(CLAVES_ALMACENAMIENTO.EXAMENES);

/** Esquema de validación de una asignatura. */
export function crearEsquemaAsignatura() {
  const { CODIGO_ASIGNATURA, NOMBRE_ASIGNATURA, DESCRIPCION_ASIGNATURA, CREDITOS } = LIMITES;
  return {
    codigo: [
      reglas.requerido('Ingresa el código de la asignatura.'),
      reglas.longitud(CODIGO_ASIGNATURA.MIN, CODIGO_ASIGNATURA.MAX),
      reglas.patron(/^[A-Za-z0-9-]+$/, 'Usa solo letras, números y guiones (ej: MAT-01).'),
    ],
    nombre: [
      reglas.requerido('Ingresa el nombre de la asignatura.'),
      reglas.longitud(NOMBRE_ASIGNATURA.MIN, NOMBRE_ASIGNATURA.MAX),
    ],
    descripcion: [
      reglas.requerido('Escribe una descripción de la asignatura.'),
      reglas.longitud(DESCRIPCION_ASIGNATURA.MIN, DESCRIPCION_ASIGNATURA.MAX),
    ],
    creditos: [
      reglas.requerido('Indica el número de créditos.'),
      reglas.numeroEntero(CREDITOS.MIN, CREDITOS.MAX),
    ],
  };
}

/** Limpia los datos del formulario: espacios y código en mayúsculas. */
function normalizarDatos(datos) {
  return {
    codigo: String(datos.codigo ?? '').trim().toUpperCase(),
    nombre: String(datos.nombre ?? '').trim().replace(/\s+/g, ' '),
    descripcion: String(datos.descripcion ?? '').trim(),
    creditos: String(datos.creditos ?? '').trim(),
  };
}

/** Valida formato y código único; lanza ErrorValidacion si algo falla. */
function validarAsignatura(datos, idExcluido = null) {
  const { errores } = validar(datos, crearEsquemaAsignatura());
  const codigoRepetido = asignaturas
    .obtenerTodos()
    .some((asignatura) => asignatura.id !== idExcluido && asignatura.codigo === datos.codigo);
  if (codigoRepetido && !errores.codigo) {
    errores.codigo = `Ya existe una asignatura con el código ${datos.codigo}.`;
  }
  if (Object.keys(errores).length > 0) throw new ErrorValidacion(errores);
}

/** @returns {object[]} Asignaturas ordenadas por nombre. */
export function obtenerAsignaturas() {
  return asignaturas.obtenerTodos().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

/** @returns {object|null} */
export function obtenerAsignaturaPorId(id) {
  return asignaturas.obtenerPorId(id);
}

/** @returns {object} Asignatura creada. @throws {ErrorValidacion} */
export function crearAsignatura(datosFormulario) {
  const datos = normalizarDatos(datosFormulario);
  validarAsignatura(datos);
  return asignaturas.agregar({ ...datos, creditos: Number(datos.creditos) });
}

/** @returns {object} Asignatura actualizada. @throws {ErrorValidacion|Error} */
export function actualizarAsignatura(id, datosFormulario) {
  if (!asignaturas.obtenerPorId(id)) {
    throw new Error('La asignatura que intentas editar ya no existe.');
  }
  const datos = normalizarDatos(datosFormulario);
  validarAsignatura(datos, id);
  return asignaturas.actualizar(id, { ...datos, creditos: Number(datos.creditos) });
}

/** @returns {number} Cantidad de exámenes asociados a la asignatura. */
export function contarExamenesDeAsignatura(id) {
  return examenes.obtenerTodos().filter((examen) => examen.asignaturaId === id).length;
}

/** @throws {Error} Si la asignatura tiene exámenes asociados o ya no existe. */
export function eliminarAsignatura(id) {
  const enUso = contarExamenesDeAsignatura(id);
  if (enUso > 0) {
    throw new Error(`No se puede eliminar: hay ${enUso} examen(es) asociados a esta asignatura.`);
  }
  if (!asignaturas.eliminar(id)) {
    throw new Error('La asignatura que intentas eliminar ya no existe.');
  }
}
