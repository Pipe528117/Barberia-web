import { sb, ok } from '../config/supabase.js';

export const resumen = async (desde, hasta) =>
  ok(await sb.rpc('resumen_ingresos', { desde, hasta }));