-- ─────────────────────────────────────────────────────────────────────────────
-- TU LÍNEA DE VIDA (el río) — página propia de la persona asesorada, con sus
-- propias tablas. NO confundir con el paso «Línea de Vida» del recorrido de
-- Psicología (`metodo_psicologia`), que sigue como está.
--   · linea_vida        — una fila por persona: la EDAD que fija María (el río
--                         tiene un año por cada edad, de 0 a esa edad).
--   · linea_vida_hito   — lo que la persona escribe en cada año (una piedra).
--   · linea_vida_marea  — periodos que marca SOLO María (franja teñida).
--
-- Ejecutar en el editor SQL de Supabase (una sola vez). Si se corre desde fuera,
-- por el POOLER (el host directo es solo IPv6).
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.linea_vida (
  -- text, igual que public."user".id (nanoid, NO uuid).
  user_id     text primary key,
  edad        integer not null check (edad between 0 and 120),
  updated_at  timestamptz not null default now()
);

create table if not exists public.linea_vida_hito (
  user_id     text not null,
  edad        integer not null check (edad between 0 and 120),
  -- 'recuerdo' (círculo) · 'cambio' (rombo) · 'semilla' (algo que empezó y sigue)
  tipo        text not null default 'recuerdo',
  recuerdo    text not null default '',
  sintio      text not null default '',
  con_quien   text not null default '',
  -- Cómo fue ese momento: -2 (muy difícil) … 2 (muy bueno). Es la altura de la piedra.
  tono        integer not null default 0 check (tono between -2 and 2),
  updated_at  timestamptz not null default now(),
  primary key (user_id, edad)
);

create table if not exists public.linea_vida_marea (
  id          uuid primary key default gen_random_uuid(),
  user_id     text not null,
  desde       integer not null check (desde between 0 and 120),
  hasta       integer not null check (hasta between 0 and 120),
  nota        text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists linea_vida_marea_user on public.linea_vida_marea (user_id);

-- RLS activado SIN políticas: el backend usa la service_role (salta RLS).
alter table public.linea_vida        enable row level security;
alter table public.linea_vida_hito   enable row level security;
alter table public.linea_vida_marea  enable row level security;
