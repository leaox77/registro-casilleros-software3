-- Proyecto 9 · Control de pagos de alquiler de casilleros
-- Ejecutar completo en Supabase > SQL Editor. Se puede volver a ejecutar sin borrar datos.

create table if not exists public.encargados (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nombre  text not null
);

create table if not exists public.estudiantes (
  id         bigint generated always as identity primary key,
  ru         text not null unique check (ru ~ '^[0-9]{6,8}$'),
  ci         text not null unique check (ci ~ '^[0-9]{5,10}(-[0-9A-Z]{1,2})?$'),
  nombres    text not null check (char_length(btrim(nombres)) between 2 and 60),
  apellidos  text not null check (char_length(btrim(apellidos)) between 2 and 60),
  correo     text not null check (correo ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'),
  creado_en  timestamptz not null default now()
);

create table if not exists public.casilleros (
  id             bigint generated always as identity primary key,
  numero         int not null unique check (numero between 1 and 999),
  ubicacion      text not null check (char_length(btrim(ubicacion)) >= 3),
  cuota_mensual  numeric(10,2) not null check (cuota_mensual between 1 and 500),
  creado_en      timestamptz not null default now()
);

create table if not exists public.alquileres (
  id             bigint generated always as identity primary key,
  estudiante_id  bigint not null references public.estudiantes(id),
  casillero_id   bigint not null references public.casilleros(id),
  fecha_inicio   date not null,
  fecha_fin      date,
  -- La cuota se copia al alquilar: un cambio posterior de precio no altera deudas pasadas.
  cuota_mensual  numeric(10,2) not null check (cuota_mensual > 0),
  check (fecha_fin is null or fecha_fin >= fecha_inicio)
);

create unique index if not exists un_alquiler_activo_por_casillero
  on public.alquileres (casillero_id) where fecha_fin is null;
create unique index if not exists un_alquiler_activo_por_estudiante
  on public.alquileres (estudiante_id) where fecha_fin is null;

create table if not exists public.pagos (
  id              bigint generated always as identity primary key,  -- número de comprobante
  alquiler_id     bigint not null references public.alquileres(id),
  monto           numeric(10,2) not null check (monto > 0),
  metodo          text not null check (metodo in ('EFECTIVO','QR','TRANSFERENCIA')),
  referencia      text,
  fecha_pago      date not null,
  registrado_por  uuid not null references auth.users(id),
  registrado_en   timestamptz not null default now()
);
create index if not exists pagos_por_alquiler on public.pagos (alquiler_id);

-- "Hoy" siempre en hora de Bolivia.
create or replace function public.hoy_bolivia() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/La_Paz')::date
$$;

create or replace function public.es_encargado() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.encargados where user_id = auth.uid())
$$;

-- Misma regla que src/modulos/fechas.js
create or replace function public.meses_cobrables(inicio date, corte date) returns int
language sql immutable set search_path = '' as $$
  select case when corte < inicio then 0 else
    ((extract(year from corte) - extract(year from inicio)) * 12
      + extract(month from corte) - extract(month from inicio))::int
    + case when extract(day from corte) >= least(
          extract(day from inicio),
          extract(day from (date_trunc('month', corte) + interval '1 month - 1 day')))
      then 1 else 0 end
  end
$$;

-- CU-02: único camino para insertar un pago. Bloquea el alquiler para evitar doble cobro.
create or replace function public.registrar_pago(
  p_alquiler_id bigint, p_monto numeric, p_metodo text, p_fecha date, p_referencia text default null
) returns public.pagos
language plpgsql security definer set search_path = '' as $$
declare
  v_alquiler public.alquileres;
  v_deuda numeric;
  v_pago public.pagos;
begin
  if not public.es_encargado() then
    raise exception 'No autorizado.' using errcode = '42501';
  end if;
  select * into v_alquiler from public.alquileres where id = p_alquiler_id for update;
  if not found then raise exception 'El estudiante no tiene un alquiler.'; end if;
  if p_monto is null or p_monto <> round(p_monto, 2) then
    raise exception 'El monto debe ser un número con máximo 2 decimales.';
  end if;
  if p_monto <= 0 then raise exception 'El monto debe ser mayor a cero.'; end if;
  if p_metodo is null or p_metodo not in ('EFECTIVO','QR','TRANSFERENCIA') then
    raise exception 'Método de pago no válido.';
  end if;
  if p_fecha is null or p_fecha > public.hoy_bolivia() then
    raise exception 'La fecha de pago es obligatoria y no puede ser futura.';
  end if;
  v_deuda := public.meses_cobrables(v_alquiler.fecha_inicio,
               least(public.hoy_bolivia(), v_alquiler.fecha_fin)) * v_alquiler.cuota_mensual
             - coalesce((select sum(monto) from public.pagos where alquiler_id = p_alquiler_id), 0);
  if v_deuda <= 0 then raise exception 'El alquiler no tiene deuda pendiente.'; end if;
  if p_monto > v_deuda then raise exception 'El monto supera la deuda pendiente.'; end if;

  insert into public.pagos (alquiler_id, monto, metodo, referencia, fecha_pago, registrado_por)
  values (p_alquiler_id, p_monto, p_metodo, nullif(btrim(p_referencia), ''), p_fecha, auth.uid())
  returning * into v_pago;
  return v_pago;
end $$;

-- Seguridad: RLS en todas las tablas. Sin sesión de encargado no se ve ni se escribe nada.
alter table public.encargados  enable row level security;
alter table public.estudiantes enable row level security;
alter table public.casilleros  enable row level security;
alter table public.alquileres  enable row level security;
alter table public.pagos       enable row level security;

drop policy if exists encargado_propio on public.encargados;
create policy encargado_propio on public.encargados
  for select to authenticated using (user_id = (select auth.uid()));

do $$
declare t text; op text;
begin
  foreach t in array array['estudiantes','casilleros','alquileres'] loop
    foreach op in array array['select','insert','update'] loop
      execute format('drop policy if exists encargado_%s on public.%I', op, t);
    end loop;
    execute format('create policy encargado_select on public.%I for select to authenticated using (public.es_encargado())', t);
    execute format('create policy encargado_insert on public.%I for insert to authenticated with check (public.es_encargado())', t);
    execute format('create policy encargado_update on public.%I for update to authenticated using (public.es_encargado()) with check (public.es_encargado())', t);
  end loop;
end $$;

drop policy if exists encargado_select on public.pagos;
create policy encargado_select on public.pagos
  for select to authenticated using (public.es_encargado());
-- No hay políticas de insert/update/delete en pagos: son inmutables y solo entran por registrar_pago().

revoke all on public.encargados, public.estudiantes, public.casilleros,
  public.alquileres, public.pagos from anon, authenticated;
grant select on public.encargados, public.pagos to authenticated;
grant select, insert, update on public.estudiantes, public.casilleros, public.alquileres to authenticated;
revoke execute on function public.registrar_pago(bigint, numeric, text, date, text) from public, anon;
revoke execute on function public.es_encargado() from public, anon;
grant execute on function public.registrar_pago(bigint, numeric, text, date, text) to authenticated;
grant execute on function public.es_encargado() to authenticated;
