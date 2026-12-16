alter table barberos enable row level security;
alter table servicios enable row level security;
alter table clientes enable row level security;
alter table citas enable row level security;
alter table cita_adicionales enable row level security;
alter table auditoria enable row level security;

create or replace function es_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from barberos where user_id = auth.uid() and rol = 'admin' and activo);
$$;
create or replace function es_barbero() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from barberos where user_id = auth.uid() and activo);
$$;

create policy servicios_ver on servicios for select using (activo or es_admin());
create policy servicios_admin on servicios for all using (es_admin()) with check (es_admin());

create policy barberos_ver on barberos for select using (auth.uid() is not null);
create policy barberos_admin on barberos for all using (es_admin()) with check (es_admin());

create policy clientes_ver on clientes for select using (user_id = auth.uid() or es_admin());
create policy clientes_barbero_ver on clientes for select using (
  id in (select cliente_id from citas
         where barbero_id in (select id from barberos where user_id = auth.uid()))
);
create policy clientes_crear on clientes for insert
  with check (user_id = auth.uid() and bloqueado = false);
create policy clientes_editar on clientes for update
  using (user_id = auth.uid() or es_admin())
  with check (es_admin() or (user_id = auth.uid() and bloqueado = false));

create policy citas_ver on citas for select using (
  es_admin()
  or cliente_id in (select id from clientes where user_id = auth.uid())
  or barbero_id in (select id from barberos where user_id = auth.uid())
);
create policy citas_crear on citas for insert with check (
  cliente_id in (select id from clientes where user_id = auth.uid())
);
create policy citas_actualizar on citas for update using (
  es_admin()
  or barbero_id in (select id from barberos where user_id = auth.uid())
  or cliente_id in (select id from clientes where user_id = auth.uid())
);

create or replace function limitar_cambios_cita() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if es_barbero() then return new; end if;
  if new.estado <> 'cancelada'
     or new.precio_cobrado <> old.precio_cobrado
     or new.inicio <> old.inicio or new.fin <> old.fin
     or new.barbero_id