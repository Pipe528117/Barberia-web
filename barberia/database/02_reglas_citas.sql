alter table citas add constraint sin_cruces
  exclude using gist (barbero_id with =, tstzrange(inicio, fin) with &&)
  where (estado in ('pendiente','confirmada'));

alter table citas add constraint cliente_sin_cruces
  exclude using gist (cliente_id with =, tstzrange(inicio, fin) with &&)
  where (estado in ('pendiente','confirmada'));

create or replace function preparar_cita() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_precio integer; v_dur integer; v_activas integer; v_bloq boolean;
begin
  select bloqueado into v_bloq from clientes where id = new.cliente_id;
  if v_bloq then raise exception 'Cliente bloqueado'; end if;

  select precio, duracion_min into v_precio, v_dur
    from servicios where id = new.servicio_id and activo and tipo = 'corte';
  if v_precio is null then raise exception 'Servicio no valido'; end if;

  if new.inicio < now() then raise exception 'No se agenda en el pasado'; end if;
  if new.inicio > now() + interval '60 days' then
    raise exception 'Solo hasta 60 dias adelante'; end if;

  select count(*) into v_activas from citas
    where cliente_id = new.cliente_id
      and estado in ('pendiente','confirmada') and inicio > now();
  if v_activas >= 2 then raise exception 'Maximo 2 citas activas por cliente'; end if;

  new.precio_cobrado := v_precio;
  new.fin := new.inicio + make_interval(mins => v_dur);
  new.estado := 'pendiente';
  return new;
end $$;
create trigger t_preparar_cita before insert on citas
  for each row execute function preparar_cita();

create or replace function preparar_adicional() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_precio integer;
begin
  select precio into v_precio from servicios
    where id = new.servicio_id and activo and tipo = 'adicional';
  if v_precio is null then raise exception 'Adicional no valido'; end if;
  new.precio_cobrado := v_precio;
  return new;
end $$;
create trigger t_preparar_adicional before insert on cita_adicionales
  for each row execute function preparar_adicional();

create or replace function exigir_motivo_cancelacion() returns trigger
language plpgsql as $$
begin
  if new.estado = 'cancelada' and old.estado <> 'cancelada' then
    if coalesce(btrim(new.motivo_cancelacion), '') = '' then
      raise exception 'Debes indicar el motivo de la cancelacion';
    end if;
    new.cancelada_en := now();
  end if;
  return new;
end $$;
create trigger t_motivo_cancelacion before update on citas
  for each row execute function exigir_motivo_cancelacion();