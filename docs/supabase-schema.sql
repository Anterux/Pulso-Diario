-- Esquema PostgreSQL para Supabase (Sección 4 de la spec).
-- Úsalo en la Fase 5: crea un proyecto, pega esto en el SQL Editor y activa RLS.
-- En v1 la app NO lo usa: guarda todo en local (AsyncStorage).

create extension if not exists "pgcrypto";

create table if not exists public.usuarios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null default '',
  disciplinas_principales jsonb not null default '["ciclismo","atletismo"]',
  metas_diarias jsonb not null default '{}',
  preferencias_notificaciones jsonb not null default '{}',
  fecha_creacion timestamptz not null default now()
);

create table if not exists public.entrenamientos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  tipo_disciplina text not null check (tipo_disciplina in ('ciclismo','atletismo','otro')),
  fecha_hora timestamptz not null,
  duracion_minutos int not null check (duracion_minutos >= 0),
  distancia_km double precision not null default 0,
  intensidad_carga double precision,
  frecuencia_cardiaca_prom int,
  frecuencia_cardiaca_max int,
  ritmo_o_velocidad double precision,
  cadencia_o_vatios double precision,
  notas text not null default '',
  origen_datos text not null check (origen_datos in ('huawei_watch','manual'))
);

create table if not exists public.salud_y_recuperacion (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  fecha date not null,
  sueno_total_minutos int not null default 0,
  sueno_profundo_minutos int not null default 0,
  sueno_rem_minutos int not null default 0,
  sueno_ligero_minutos int not null default 0,
  fc_reposo int,
  indice_recuperacion double precision,
  sugerencia_generada text,
  unique (usuario_id, fecha)
);

create table if not exists public.metricas_historicas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  fecha date not null,
  vo2_max double precision,
  pasos_totales int,
  km_acumulados_semana double precision not null default 0,
  km_acumulados_mes double precision not null default 0,
  km_acumulados_anio double precision not null default 0,
  unique (usuario_id, fecha)
);

create table if not exists public.habitos_y_calendario (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  fecha date not null,
  minutos_estudio int not null default 0,
  ahorro_registrado boolean not null default false,
  monto_ahorrado double precision,
  actividades_completadas jsonb not null default '[]',
  evento_calendario_titulo text,
  tipo_dia_planificado text check (tipo_dia_planificado in ('entrenamiento','descanso','recuperacion_activa')),
  unique (usuario_id, fecha)
);

-- Seguridad (regla #4): Row Level Security. Cada usuario solo ve lo suyo.
-- Requiere auth de Supabase; el id de usuarios debe coincidir con auth.uid().
alter table public.usuarios enable row level security;
alter table public.entrenamientos enable row level security;
alter table public.salud_y_recuperacion enable row level security;
alter table public.metricas_historicas enable row level security;
alter table public.habitos_y_calendario enable row level security;

create policy "usuarios_own" on public.usuarios
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "entrenamientos_own" on public.entrenamientos
  for all using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
create policy "salud_own" on public.salud_y_recuperacion
  for all using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
create policy "metricas_own" on public.metricas_historicas
  for all using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
create policy "habitos_own" on public.habitos_y_calendario
  for all using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
