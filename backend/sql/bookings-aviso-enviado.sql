-- Reservas: ¿ya le llegó a María el aviso de «Nueva reserva»?
-- Las filas que ya existen se quedan en `true` (no se reenvía nada antiguo).
-- Las reservas nuevas entran en `false` y pasan a `true` cuando el aviso sale;
-- si no sale (p. ej. el servidor publicado no puede mandar correo), al encender
-- el backend en local se reenvían los pendientes.
alter table public.bookings add column if not exists aviso_enviado boolean not null default true;
