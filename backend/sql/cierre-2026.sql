-- Test de cierre de año 2026 (/cierre-2026): lo que responde la gente, SIN cuenta y SIN datos personales.
-- Ejecútalo una vez en el SQL editor de Supabase.
--
-- Una fila por persona. El `id` lo inventa el navegador (un uuid al azar que guarda en su propio
-- dispositivo): así, si la web reenvía lo mismo dos veces o la persona va guardando según responde,
-- se ACTUALIZA la misma fila y nunca se duplica ni se pierde nada.
--   respuestas: { "<clave de la pregunta>": "<valor>" | ["<valor>", …] }  (lo no contestado no aparece)
--   completo:   true cuando la persona llegó al final (pulsó «Acabar» o descargó el PDF)
--   contacto:   OPCIONAL, lo que escribe en la última pantalla si quiere que María la contacte
--               (correo, teléfono con prefijo o usuario de Instagram). Si no lo escribe, queda null
--               y la fila sigue siendo anónima: sin nombre, sin email, sin IP.
--   contacto_avisado: el último contacto del que ya se avisó a María por correo (para no repetir).

create table if not exists public.cierre_respuesta (
  id          uuid primary key,
  respuestas  jsonb not null default '{}'::jsonb,
  completo    boolean not null default false,
  contacto    text,
  contacto_avisado text,
  idioma      text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists cierre_respuesta_created_at_idx on public.cierre_respuesta (created_at desc);

-- El backend accede con SERVICE_ROLE_KEY (salta RLS): RLS activada y SIN políticas = nadie más entra.
alter table public.cierre_respuesta enable row level security;

-- Si la tabla ya se creó antes de existir el campo de contacto:
alter table public.cierre_respuesta add column if not exists contacto text;
alter table public.cierre_respuesta add column if not exists contacto_avisado text;
