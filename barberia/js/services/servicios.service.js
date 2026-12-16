import { sb, ok } from '../config/supabase.js';
const COLS = 'id,nombre,precio,duracion_min,descripcion,activo';
const listar = async tipo =>
  ok(await sb.from('servicios').select(COLS).eq('tipo', tipo).eq('activo', true).order('precio'));
export const listarCortes = () => listar('corte');
export const listarAdicionales = () => listar('adicional');
export const crear = async s => ok(await sb.from('servicios').insert(s));
export const actualizar = async (id, cambios) => ok(await sb.from('servicios').update(cambios).eq('id', id));