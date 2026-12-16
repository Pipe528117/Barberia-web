create or replace function registrar_auditoria() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into auditoria (tabla, operacion, fila_id, usuario, datos_anteriores, datos_nuevos)
  values (tg_table_name, tg_op,
          coalesce((to_jsonb(new)->>'id')::uuid, (to_jsonb(old)->>'id')::uuid),
          auth.uid(),
          case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
          case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end);
  return coalesce(new, old);
end $$;

create trigger a_citas after insert or update or delete on citas
  for each row execute function registrar_auditoria();
create trigger a_servicios after insert or update or delete on servicios
  for each row execute function registrar_auditoria();
create trigger a_barberos after insert or update or delete on barberos
  for each row execute function registrar_auditoria();