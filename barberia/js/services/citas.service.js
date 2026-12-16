import { sb, ok } from '../config/supabase.js';

export const obtenerPorUsuario = async userId =>
  ok(await sb.from('clientes').select('*').eq('user_id', userId).maybeSingle());

export const crear = async ({ userId, nombre, telefono, correo }) =>
  ok(await sb.from('clientes').insert({ user_id: userId, nombre, telefono, correo }).select().single());