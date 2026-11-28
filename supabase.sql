-- Ejecutar en Supabase > SQL Editor
create table if not exists public.reportes (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  user_id      uuid not null default auth.uid() references auth.users(id),
  categoria    text not null check (categoria in ('Obstáculo','Infraestructura','Otro')),
  descripcion  text not null,
  latitud      double precision not null,
  longitud     double precision not null,
  accel_x      double precision not null,
  accel_y      double precision not null,
  accel_z      double precision not null,
  temperatura_c double precision not null,
  humedad_pct  double precision not null,
  elevacion_m  double precision            -- extra opcional (se muestra en el detalle)
);

alter table public.reportes enable row level security;

create policy "ver reportes" on public.reportes
  for select to authenticated using (true);

create policy "crear reportes propios" on public.reportes
  for insert to authenticated with check (auth.uid() = user_id);
