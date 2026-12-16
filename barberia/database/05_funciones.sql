create or replace function horas_ocupadas(p_barbero uuid, p_desde timestamptz, p_hasta timestamptz)
returns table (inicio timestamptz, fin timestamptz)
language sql security definer set search_path = public stable as $$
  select c.inicio, c.fin from citas c
  where c.barbero_id = p_barbero
    and c.estado in ('pendiente','confirmada')
    and c.inicio >= p_desde and c.inicio < p_hasta;
$$;
revoke all on function horas_ocupadas(uuid, timestamptz, timestamptz) from public, anon;
grant execute on function horas_ocupadas(uuid, timestamptz, timestamptz) to authenticated;

create or replace function resumen_ingresos(desde date, hasta date)
returns table (barbero text, citas_completadas bigint, ingresos bigint)
language sql security definer set search_path = public stable as $$
  select b.nombre, count(c.id), coalesce(sum(
           c.precio_cobrado + coalesce(
             (select sum(a.precio_cobrado) from cita_adicionales a where a.cita_id = c.id), 0)), 0)
  from barberos b
  left join citas c on c.barbero_id = b.id and c.estado = 'completada'
       and c.inicio::date between desde and hasta
  where es_admin()
  group by b.nombre;
$$;
revoke all on function resumen_ingresos(date, date) from public, anon;
grant execute on function resumen_ingresos(date, date) to authenticated;