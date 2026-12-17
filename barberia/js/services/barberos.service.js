import { sb, ok } from '../config/supabase.js';

export const listarActivos = async () =>
  ok(await sb.from('barberos').select('id,nombre,foto').eq('activo', true).order('nombre'));

export const listarTodos = async () => // solo admin
  ok(await sb.from('barberos').select('id,nombre,rol,activo,telegram_chat_id').order('nombre'));

export const actualizar = async (id, cambios) => // solo admin
  ok(await sb.from('barberos').update(cambios).eq('id', id));