import { exigirSesion } from './auth.guard.js';
import { rutaSegunRol } from '../services/auth.service.js';

export async function exigirRol(...roles) {
  const perfil = await exigirSesion();
  if (!roles.includes(perfil.rol)) { location.replace(rutaSegunRol(perfil.rol)); return new Promise(() => {}); }
  return perfil;
}