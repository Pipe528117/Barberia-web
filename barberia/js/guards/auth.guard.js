import { obtenerPerfil } from '../services/auth.service.js';
import { RUTAS } from '../config/constantes.js';

export async function exigirSesion() {
  const perfil = await obtenerPerfil();
  if (!perfil) { location.replace(RUTAS.login); return new Promise(() => {}); }
  return perfil;
}