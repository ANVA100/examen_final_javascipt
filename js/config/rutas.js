
export const RUTAS = [

  { patron: '/', redirigir: '/login' },
  { patron: '/login', componente: 'vista-login', titulo: 'Iniciar sesión', soloInvitados: true },


  { patron: '/examenes', componente: 'vista-catalogo', titulo: 'Exámenes disponibles' },
  { patron: '/examen/:id', componente: 'vista-examen', titulo: 'Presentando examen', modo: 'examen' },
  { patron: '/componentes', componente: 'vista-componentes', titulo: 'Galería de Web Components' },

  { patron: '/admin', redirigir: '/admin/examenes' },
  { patron: '/admin/examenes', componente: 'vista-examenes', titulo: 'Gestión de exámenes', privada: true },
  { patron: '/admin/examenes/:id/preguntas', componente: 'vista-preguntas', titulo: 'Preguntas del examen', privada: true },
  { patron: '/admin/asignaturas', componente: 'vista-asignaturas', titulo: 'Gestión de asignaturas', privada: true },
  { patron: '/admin/usuarios', componente: 'vista-usuarios', titulo: 'Gestión de usuarios', privada: true },
  { patron: '/admin/resultados', componente: 'vista-resultados', titulo: 'Resultados', privada: true },
  { patron: '/admin/respaldo', componente: 'vista-respaldo', titulo: 'Respaldo de datos', privada: true },
];
