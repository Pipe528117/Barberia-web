export const NEGOCIO = 'Barbería';
export const HORARIO = { abre: 9, cierra: 19, dias: [1, 2, 3, 4, 5, 6] }; // 0 = domingo
export const PASO_MIN = 30;
export const DIAS_MAX = 60;

export const MOTIVOS_CLIENTE = ['Tengo otro compromiso', 'Me surgió un imprevisto', 'Me equivoqué de día u hora', 'Voy a reagendar para otro día', 'Encontré otro barbero', 'Otro'];
export const MOTIVOS_BARBERO = ['Estoy enfermo', 'Se me cruzó otra cita', 'El cliente no llegó', 'Emergencia personal', 'Otro'];

export const RUTAS = {
  login: '/login.html',
  cliente: '/pages/cliente/agendar.html',
  barbero: '/pages/barbero/agenda.html',
  admin: '/pages/admin/panel.html'
};