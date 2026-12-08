-- Borra la tabla camino_visto (los ticks de «visto» del camino se quitaron de la web: ya no se
-- leen ni se escriben). Pegar en el SQL editor de Supabase. Es irreversible: se pierde lo que
-- hubiera apuntado. Repetible (if exists).
drop table if exists public.camino_visto;
