import { sb, ok } from '../config/supabase.js';
import { RUTAS } from '../config/constantes.js';

export const entrarConGoogle = () =>
  sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + RUTAS.login } });

export const entrarConCorreo = async (email, password) =>
  ok(await sb.auth.signInWithPassword({ email, password }));

export const salir = async () => { await sb.auth.signOut(); location.href = RUTAS.login; };

export const cerrarSesion = () => sb.auth.signOut();

export const recuperarContrasena = async email =>
  ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/restablecer.html' }));

export const obtenerUsuario = async () => (await sb.auth.getSession()).data.session?.user ?? null;

export async function obtenerPerfil() {
  const user = await obtenerUsuario();
  if (!user) return null;
  const barbero = ok(await sb.from('barberos').select('id,nombre,rol').eq('user_id', user.id).eq('activo', true).maybeSingle());
  if (barbero) return { user, rol: barbero.rol, barbero };
  const cliente = ok(await sb.from('clientes').select('*').eq('user_id', user.id).maybeSingle());
  return { user, rol: 'cliente', cliente };
}

export const rutaSegunRol = rol => RUTAS[rol === 'admin' ? 'admin' : rol === 'barbero' ? 'barbero' : 'cliente'];
export const rutaSegunRol = rol => RUTAS[rol === 'admin' ? 'admin' : rol === 'barbero' ? 'barbero' : 'cliente'];