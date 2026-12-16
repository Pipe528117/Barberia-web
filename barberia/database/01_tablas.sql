create extension if not exists btree_gist;

create table barberos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id),
  nombre text not null,
  rol text not null check (rol in ('admin','barbero')),
  telegram_chat_id bigint,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table servicios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo text not null check (tipo in ('corte','adicional')),
  precio integer not null check (precio >= 0),
  duracion_min integer not null default 30 check (duracion_min > 0),
  descripcion text,
  activo boolean not null default true
);

create table clientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id),
  nombre text not null check (length(nombre) between 2 and 80),
  telefono text check (telefono ~ '^[0-9+ ]{7,15}$'),
  correo text,
  bloqueado boolean not null default false,
  creado_en timestamptz not null default now()
);

create table citas (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes(id),
  barbero_id uuid not null references barberos(id),
  servicio_id uuid not null references servicios(id),
  inicio timestamptz not null,
  fin timestamptz not null,
  precio_cobrado integer not null default 0,
  estado text not null default 'pendiente'
    check (estado in ('pendiente','confirmada','cancelada','completada')),
  motivo_cancelacion text
    check (motivo_cancelacion is null or length(btrim(motivo_cancelacion)) between 3 and 200),
  cancelada_en timestamptz,
  creado_en timestamptz not null default now(),
  check (fin > inicio)
);

create table cita_adicionales (
  cita_id uuid references citas(id) on delete cascade,
  servicio_id uuid references servicios(id),
  precio_cobrado integer not null default 0,
  primary key (cita_id, servicio_id)
);

create table auditoria (
  id bigint generated always as identity primary key,
  tabla text not null,
  operacion text not null,
  fila_id uuid,
  usuario uuid,
  datos_anteriores jsonb,
  datos_nuevos jsonb,
  creado_en timestamptz not null default now()
);