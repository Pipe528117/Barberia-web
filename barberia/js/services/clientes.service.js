import { sb, ok } from '../config/supabase.js';
const SEL = 'id,inicio,fin,estado,precio_cobrado,motivo_cancelacion,servicios!servicio_id(nombre),barberos!barbero_id(nombre),clientes!cliente_id(nombre,telefono)';
export const horasOcupadas = async (barberoId, desde, hasta) =>
  ok(await sb.rpc('horas_ocupadas', { p_barbero: barberoId, p_desde: desde.toISOString(), p_hasta: hasta.toISOString() }));

export const agendar = async ({ clienteId, barberoId, servicioId, inicio, fin }) =>
  ok(await sb.from('citas').insert({
    cliente_id: clienteId, barbero_id: barberoId, servicio_id: servicioId,
    inicio: inicio.toISOString(), fin: fin.toISOString()
  }));
export const citasActivasDelCliente = async clienteId =>
  ok(await sb.from('citas').select(SEL).eq('cliente_id', clienteId)
    .in('estado', ['pendiente', 'confirmada']).gte('inicio', new Date().toISOString()).order('inicio'));
export const citasDelBarbero = async