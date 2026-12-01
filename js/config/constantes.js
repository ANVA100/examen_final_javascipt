

export const NOMBRE_APLICACION = 'Acme School';

export const CLAVES_ALMACENAMIENTO = Object.freeze({
  USUARIOS: 'acme_usuarios',
  EXAMENES: 'acme_examenes',
  ASIGNATURAS: 'acme_asignaturas',
  INTENTOS: 'acme_intentos',
  INTENTO_ACTIVO: 'acme_intento_activo',
  SESION: 'acme_sesion',
  TEMA: 'acme_tema',
});


export const TEMAS = Object.freeze({
  CLARO: 'claro',
  OSCURO: 'oscuro',
});
 
export const CARGOS = Object.freeze({
  ADMINISTRATIVO: 'administrativo',
  DOCENTE: 'docente',
});

export const NOMBRES_CARGOS = Object.freeze({
  [CARGOS.ADMINISTRATIVO]: 'Administrativo',
  [CARGOS.DOCENTE]: 'Docente',
});

export const MOTIVOS_FINALIZACION = Object.freeze({
  ESTUDIANTE: 'estudiante',
  TIEMPO: 'tiempo',
});


export const DURACION_SESION_MS = 8 * 60 * 60 * 1000;

export const LIMITES = Object.freeze({
 
  IDENTIFICACION: Object.freeze({ MIN: 5, MAX: 15 }), 
  NOMBRE_COMPLETO: Object.freeze({ MIN: 3, MAX: 80 }), 
  TELEFONO: Object.freeze({ MIN: 7, MAX: 15 }), 
  CONTRASENA: Object.freeze({ MIN: 8, MAX: 64 }),


  CODIGO_EXAMEN: Object.freeze({ MIN: 2, MAX: 15 }), 
  TITULO_EXAMEN: Object.freeze({ MIN: 3, MAX: 100 }), 
  TIEMPO_MINUTOS: Object.freeze({ MIN: 1, MAX: 300 }),
  PORCENTAJE_APROBACION: Object.freeze({ MIN: 1, MAX: 100 }), 
  DESCRIPCION_EXAMEN: Object.freeze({ MIN: 10, MAX: 500 }), 


  CODIGO_ASIGNATURA: Object.freeze({ MIN: 2, MAX: 15 }), 
  NOMBRE_ASIGNATURA: Object.freeze({ MIN: 3, MAX: 80 }), 
  DESCRIPCION_ASIGNATURA: Object.freeze({ MIN: 10, MAX: 300 }),
  CREDITOS: Object.freeze({ MIN: 1, MAX: 20 }), 


  ENUNCIADO: Object.freeze({ MIN: 5, MAX: 300 }),
  DESCRIPCION_RESPUESTA: Object.freeze({ MIN: 1, MAX: 200 }), 
  RESPUESTAS_POR_PREGUNTA: Object.freeze({ MIN: 2, MAX: 6 }), 
});
