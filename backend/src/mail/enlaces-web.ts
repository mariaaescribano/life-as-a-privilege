/** La web de verdad. Un correo con enlaces a localhost no lo puede abrir nadie. */
export const WEB_PUBLICA_CORREOS = 'https://mariaescribano.onrender.com';

/**
 * La web a la que apuntan los ENLACES de los correos (activación, recuperar contraseña,
 * felicitación, avisos...). Sale de `EMAIL_LINKS_URL` y, si no está, de `FRONTEND_URL`.
 * Si lo que sale es localhost (tu .env de programar), NUNCA se usa: el correo lleva a la
 * web real. Así, aunque estés en local, quien lo recibe puede abrir el enlace.
 */
export function webParaCorreos(): string {
  const url = (process.env.EMAIL_LINKS_URL || process.env.FRONTEND_URL || '').trim().replace(/\/+$/, '');
  if (!url || /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/i.test(url)) return WEB_PUBLICA_CORREOS;
  return url;
}
