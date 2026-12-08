import { webParaCorreos } from '../mail/enlaces-web';
import { BadRequestException, ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { AuthService } from 'src/auth/auth.service';
import { DatabaseService } from 'src/database.service';
import { randomString } from 'src/Global';
import * as bcrypt from 'bcrypt';
import { CreateUser, LoginUser, UpdateUser } from '../dtos/user.types';
import { MailService } from '../mail/mail.service';
import {
  INVITACION_TTL_MS,
  crearTokenRecuperacion,
  crearTokenAccesoLectura,
  tokenAccesoLecturaValido,
  leerUserIdDeToken,
  tokenRecuperacionValido,
} from '../auth/password-reset.util';
import { isAdminEmail } from '../auth/admin.util';
import { crearTokenConfirmacion, leerTokenConfirmacion } from '../auth/confirmar-cuenta.util';
import { PREFIJO_LECTURA, esIdLectura } from '../lectura/lectura-id';


/** Las ocho disciplinas de «El Recorrido», en el orden en que se desbloquean. */
export const DISCIPLINAS_ORDEN = [
  'metodo', 'psicologia', 'ayurveda', 'tcm',
  'fisiologia', 'nutricion', 'cabala', 'cultura',
] as const;
export type DisciplinaKey = (typeof DISCIPLINAS_ORDEN)[number];


async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

async function comparePassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

/**
 * Deja el trato en 'el' | 'ella' o en null. Cualquier otra cosa se descarta en
 * vez de guardarse: la columna lleva un check y un valor raro reventaría el
 * insert entero (y con él el registro de la cuenta).
 */
function saneaTrato(valor: unknown): 'el' | 'ella' | null {
  return valor === 'el' || valor === 'ella' ? valor : null;
}

/** Teléfono: solo dígitos y un + delante; lo que no parezca un número, a null. */
function saneaTelefono(valor: unknown): string | null {
  if (typeof valor !== 'string') return null;
  const limpio = valor.replace(/[\s().-]/g, '');
  return /^\+?\d{6,15}$/.test(limpio) ? limpio : null;
}

/** Máximo de letras del nombre que María pone a una cuenta de asesoría: sale en la marca del header. */
export const NOMBRE_ASESORIA_MAX = 20;

/** Fecha de nacimiento 'YYYY-MM-DD' real, entre 1900 y hoy. Si no, null. */
function saneaFechaNacimiento(valor: unknown): string | null {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  const [a, m, d] = valor.split('-').map(Number);
  const f = new Date(Date.UTC(a, m - 1, d));
  if (f.getUTCFullYear() !== a || f.getUTCMonth() !== m - 1 || f.getUTCDate() !== d) return null;
  if (a < 1900 || f.getTime() > Date.now()) return null;
  return valor;
}

/** El mínimo de caracteres de una contraseña, igual en registro, recuperación y «Mi cuenta». */
export const PASSWORD_MIN = 6;

/**
 * Los emails se guardan SIEMPRE en minúsculas y sin espacios: «Ana@Gmail.com» y
 * «ana@gmail.com» son la misma persona. Antes se guardaba tal cual y la
 * recuperación buscaba en minúsculas, así que quien se registró con una
 * mayúscula no recibía nunca el enlace.
 */
export function normalizaEmail(email: unknown): string {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

/**
 * Patrón para `.ilike('email', …)`: iguala sin distinguir mayúsculas (así se
 * encuentran también las cuentas antiguas guardadas con mayúsculas) pero sin
 * comodines — `_` y `%` son caracteres válidos en un email.
 */
function emailExacto(email: string): string {
  return normalizaEmail(email).replace(/[\\%_]/g, (c) => `\\${c}`);
}

/**
 * Patrón para `.ilike('name', …)`: el nombre LITERAL (sin comodines), igualado
 * sin distinguir mayúsculas. Existe porque «María» y «maría» son la misma
 * persona a la vista, y tratarlas como nombres distintos ya dejó a la admin
 * fuera de su cuenta (cambió la contraseña en una y el login comparaba contra
 * la otra).
 */
function textoExacto(texto: string): string {
  return (texto ?? '').trim().replace(/[\\%_]/g, (c) => `\\${c}`);
}

/**
 * Columnas del registro que pueden no existir todavía (su SQL sin correr). Si
 * el insert falla nombrando una, se repite sin ella: crear la cuenta importa
 * más que guardar el dato. Cada una se quita una sola vez.
 */
const COLUMNAS_OPCIONALES_REGISTRO = [
  'trato',              // sql/user-trato.sql
  'email_confirmado',   // sql/user-email-confirmado.sql
  'telefono',           // sql/user-telefono-cumple.sql
  'fecha_nacimiento',
  'comunidad_popup_visto',
];


@Injectable()
export class UserService {
  constructor(
    private readonly authService: AuthService,
    private readonly databaseService: DatabaseService,
    private readonly mailService: MailService,
  ) {}

  // --------- Verifica si el nombre o email existen ---------
  async getNomEmailExist(nom: string, email: string): Promise<{ nameExists: boolean; emailExists: boolean }> {
    const db = this.databaseService.getClient();
    // Dos consultas con .eq() parametrizado (el cliente las escapa) en lugar de
    // interpolar la entrada del usuario en un filtro .or() de PostgREST.
    const [byName, byEmail] = await Promise.all([
      // Sin distinguir mayúsculas: «María» y «maría» son el mismo nombre. Dos
      // cuentas así solo se diferencian en una tilde de más y luego nadie sabe
      // en cuál está entrando.
      db.from('user').select('name').ilike('name', textoExacto(nom)).limit(1),
      db.from('user').select('email').ilike('email', emailExacto(email)).limit(1),
    ]);
    return {
      nameExists: (byName.data ?? []).length > 0,
      emailExists: (byEmail.data ?? []).length > 0,
    };
  }

  // --------- Crear usuario ---------
  async createUser(data: CreateUser) {
    try {
      data = { ...data, name: (data.name ?? '').trim(), email: normalizaEmail(data.email) };
      if (!data.name || !data.email) throw new BadRequestException('Faltan el nombre o el email');
      if ((data.password ?? '').length < PASSWORD_MIN) {
        throw new BadRequestException(`La contraseña tiene que tener al menos ${PASSWORD_MIN} caracteres`);
      }
      // Los NOMBRES se pueden repetir (dos «María»); el EMAIL no: es lo que identifica a la cuenta.
      const { emailExists } = await this.getNomEmailExist(data.name, data.email);
      if (emailExists) throw new ConflictException('El email ya está registrado');

      let id = randomString();
      const pass = await hashPassword(data.password);

      // Sin `email_confirmado` la cuenta se crea igual, solo que no se le
      // exige confirmar; sin `comunidad_popup_visto`, no le sale el popup.
      const opcionales: Record<string, unknown> = {
        trato: saneaTrato(data.trato),
        email_confirmado: false,
        telefono: saneaTelefono(data.telefono),
        fecha_nacimiento: saneaFechaNacimiento(data.fecha_nacimiento),
        comunidad_popup_visto: false,
      };
      const quitadas = new Set<string>();

      // Reintentamos solo ante colisión de id (23505), con un tope para no
      // entrar en bucle infinito si el insert nunca devuelve la fila esperada.
      for (let intento = 0; intento < 5; intento++) {
        try {
          const fila: Record<string, unknown> = { id, name: data.name, email: data.email, password: pass };
          for (const [col, valor] of Object.entries(opcionales)) {
            if (!quitadas.has(col)) fila[col] = valor;
          }

          const { data: rows, error } = await this.databaseService.getClient()
            .from('user').insert(fila).select('id, name, email');

          if (error) throw error;

          if (rows && rows.length === 1) {
            const newUser = rows[0];
            // Ya NO se devuelve token: la cuenta no se usa hasta confirmar el
            // email con el enlace del correo de bienvenida. No se espera al
            // envío (tarda un par de segundos contra Gmail); si falla, desde
            // /logIn se puede pedir otra vez.
            this.enviarBienvenidaSinBloquear(newUser.email, newUser.name, false, newUser.id, data.next);
            return { pendienteConfirmar: true as const, email: newUser.email };
          }
          // Insert sin error pero sin fila: no reintentamos a ciegas.
          throw new Error('El insert de usuario no devolvió la fila esperada');
        } catch (error: any) {
          if (error.code === '23505') {
            id = randomString();
            continue;
          }
          // Falta una columna opcional: repetimos sin ella.
          const falta = COLUMNAS_OPCIONALES_REGISTRO.find(
            (col) => !quitadas.has(col) && String(error?.message ?? '').includes(col),
          );
          if (falta) {
            console.warn(`[createUser] la columna "${falta}" no existe (falta correr su SQL de backend/sql). Creo la cuenta sin ella.`);
            quitadas.add(falta);
            intento--; // no cuenta como colisión de id
            continue;
          }
          throw error;
        }
      }

      throw new ConflictException('No se pudo generar un id de usuario único');
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  /**
   * Manda la bienvenida en segundo plano, y con ella el aviso a la creadora de
   * que hay una cuenta nueva. Va aparte (y sin `await`) porque el envío tarda un
   * par de segundos contra el SMTP de Gmail y no tiene por qué retrasar la
   * respuesta del registro. Si el correo falla, la cuenta ya está creada: se
   * anota en el log y nada más.
   */
  private enviarBienvenidaSinBloquear(email: string, nombre: string, conGoogle = false, userId?: string, next?: string | null) {
    // Con contraseña, el botón del correo lleva el token que confirma la cuenta.
    const tokenConfirmacion = !conGoogle && userId ? crearTokenConfirmacion(userId) : undefined;
    void this.mailService
      .enviarBienvenidaCuenta(email, nombre ?? '', { conGoogle, tokenConfirmacion, next: typeof next === 'string' && /^\/premium\/[\w\-/?=&%.]*$/.test(next) ? next : undefined })
      .catch((err) => console.error('[createUser] no se pudo enviar la bienvenida:', err));
    void this.mailService
      .enviarAvisoRegistro(email, nombre ?? '', { conGoogle })
      .catch((err) => console.error('[createUser] no se pudo enviar el aviso de registro:', err));
  }

  // --------- Login ---------
  async logIn(body: LoginUser) {
    try {
      const db = this.databaseService.getClient();
      // TODAS las cuentas que pueden ser «esta persona»: las que tienen ese
      // nombre (sin distinguir mayúsculas: pueden ser varias, de antes de que
      // el registro lo impidiera) y la que tiene ese email. La contraseña
      // decide cuál es de verdad. Antes se cogía UNA por nombre exacto y, si
      // había dos «María»/«maría», se comparaba contra la equivocada y la
      // buena se quedaba fuera.
      const [porNombre, porEmail] = await Promise.all([
        db.from('user').select('*').ilike('name', textoExacto(body.name)).limit(5),
        db.from('user').select('*').ilike('email', emailExacto(body.name)).limit(1),
      ]);
      const candidatas: any[] = [...(porNombre.data ?? [])];
      for (const u of porEmail.data ?? []) {
        if (!candidatas.some((c) => c.id === u.id)) candidatas.push(u);
      }

      if (candidatas.length === 0) {
        throw new ConflictException('Nombre o email no existen');
      }

      // Cuenta de asesoría creada por María: la contraseña la puso ella y se la mandó en su correo. Se ACTIVA
      // oficialmente con que entre UNA vez (aquí, al acertar la contraseña); a partir de ahí es una cuenta normal.
      for (const user of candidatas) {
        if (!user.password) continue;
        const coinciden = await comparePassword(body.password, user.password);
        if (!coinciden) continue;
        if (user.email_confirmado === false && user.en_sesiones === true) {
          const { error: eAct } = await db.from('user').update({ email_confirmado: true }).eq('id', user.id);
          if (eAct) console.warn('[logIn] no se pudo activar la cuenta de asesoría:', eAct.message);
          user.email_confirmado = true;
        }
        // Solo `false` bloquea (cuentas registradas por su cuenta que aún no han confirmado el email): sin la
        // columna (undefined) o en cuentas antiguas y de Google (true) se entra como siempre.
        if (user.email_confirmado === false) {
          throw new ForbiddenException({
            statusCode: 403,
            code: 'EMAIL_SIN_CONFIRMAR',
            message: 'Antes de entrar tienes que confirmar tu cuenta con el enlace que te hemos enviado al correo.',
          });
        }
        const token = this.authService.generateToken(user.id, user.email);
        // No devolver nunca el hash de la contraseña al cliente.
        const { password, ...safeUser } = user;
        return { token, user: safeUser };
      }

      throw new ConflictException('La contraseña es errónea');
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  // ───────────────────────────────────────────────────────────────────────────
  // CONFIRMACIÓN DE LA CUENTA
  // ───────────────────────────────────────────────────────────────────────────

  /**
   * Marca la cuenta como confirmada si el token del correo es bueno. La primera
   * vez manda además el correo de «cuenta activada»; volver a pulsar el enlace
   * no lo repite (el update solo toca filas que seguían sin confirmar).
   */
  async confirmarCuenta(token: string) {
    const userId = leerTokenConfirmacion(token);
    if (!userId) throw new BadRequestException('El enlace de confirmación no es válido o ha caducado');

    const db = this.databaseService.getClient();
    const { data: rows, error } = await db
      .from('user')
      .update({ email_confirmado: true })
      .eq('id', userId)
      .eq('email_confirmado', false)
      .select('email, name');
    // La columna aún no existe (sql/user-email-confirmado.sql sin correr): la
    // puerta de confirmación no está activa y el enlace no tiene nada que
    // hacer. Se responde ok — misma filosofía que el registro, que también
    // funciona sin la columna — en vez de plantarle un error a quien acaba de
    // llegar del correo sin haber tocado nada.
    if (error && (error as { code?: string }).code === '42703') {
      const { data: existe } = await db.from('user').select('email').eq('id', userId).limit(1);
      if (!existe?.length) throw new NotFoundException('Esa cuenta ya no existe');
      return { ok: true as const, email: existe[0].email as string };
    }
    if (error) throw error;

    if (rows?.length) {
      const { email, name } = rows[0] as { email: string; name: string };
      void this.mailService
        .enviarCuentaActivada(email, name ?? '')
        .catch((err) => console.error('[confirmarCuenta] no se pudo enviar el correo de cuenta activada:', err));
      return { ok: true as const, email };
    }

    // Nada que actualizar: o ya estaba confirmada (enlace pulsado otra vez) o
    // la cuenta no existe.
    const { data: existe } = await db.from('user').select('email').eq('id', userId).limit(1);
    if (!existe?.length) throw new NotFoundException('Esa cuenta ya no existe');
    return { ok: true as const, email: existe[0].email as string };
  }

  /**
   * Vuelve a mandar el correo de bienvenida con el enlace de confirmación.
   * Como la recuperación, no dice nunca si la cuenta existe.
   */
  async reenviarConfirmacion(nombreOEmail: string): Promise<void> {
    const valor = (nombreOEmail ?? '').trim();
    if (!valor) return;
    const db = this.databaseService.getClient();
    const columnas = 'id, name, email, password, email_confirmado, en_sesiones';
    let { data: rows } = await db.from('user').select(columnas).eq('name', valor).limit(1);
    if (!rows?.length) {
      ({ data: rows } = await db.from('user').select(columnas).ilike('email', emailExacto(valor)).limit(1));
    }
    const user = rows?.[0] as { id: string; name: string; email: string; password: string; email_confirmado?: boolean; en_sesiones?: boolean } | undefined;
    if (!user || user.email_confirmado !== false) return;

    // Cuenta creada por la admin: no hay nada que reenviar desde aquí (la contraseña y el correo los maneja María y la
    // cuenta se activa al entrar la primera vez).
    if (user.en_sesiones === true) return;

    await this.mailService.enviarBienvenidaCuenta(user.email, user.name ?? '', {
      tokenConfirmacion: crearTokenConfirmacion(user.id),
    });
  }

  // ───────────────────────────────────────────────────────────────────────────
  // RECUPERACIÓN DE CONTRASEÑA
  //
  // Sin esto, quien se registraba con email y contraseña y la olvidaba perdía
  // para siempre el acceso a un recorrido que había pagado (solo se salvaban las
  // cuentas de Google). El token va firmado, no guardado: ver
  // `auth/password-reset.util.ts` para el porqué.
  // ───────────────────────────────────────────────────────────────────────────

  /**
   * Envía el email de recuperación si el email existe. No devuelve nunca si la
   * cuenta existe o no: contestar distinto convertiría este endpoint en un
   * comprobador de «¿está esta persona registrada aquí?».
   */
  async solicitarRecuperacion(email: string): Promise<void> {
    const limpio = normalizaEmail(email);
    if (!limpio) return;

    const { data: rows } = await this.databaseService.getClient()
      .from('user')
      .select('id, name, email, password')
      .ilike('email', emailExacto(limpio))
      .limit(1);

    const user = rows?.[0] as { id: string; name: string; email: string; password: string } | undefined;
    if (!user?.password) return; // cuenta inexistente o sin contraseña utilizable

    const token = crearTokenRecuperacion(user.id, user.password);
    const frontendUrl = webParaCorreos();
    const enlace = `${frontendUrl}/recuperar?token=${encodeURIComponent(token)}`;

    // Sin esperarlo: quien pide el enlace no tiene que esperar a que salga el correo.
    void this.mailService
      .enviarRecuperacionPassword(user.email, user.name ?? '', enlace)
      .catch((err) => console.error('[recuperacion] no se pudo enviar el correo:', err));
  }

  /** Cambia la contraseña si el token es válido. El token queda inservible al hacerlo. */
  async restablecerPassword(token: string, nuevaPassword: string) {
    const pass = (nuevaPassword ?? '').trim();
    if (pass.length < PASSWORD_MIN) {
      throw new BadRequestException(`La contraseña tiene que tener al menos ${PASSWORD_MIN} caracteres`);
    }

    const userId = leerUserIdDeToken(token);
    if (!userId) throw new BadRequestException('El enlace no es válido');

    const { data: rows } = await this.databaseService.getClient()
      .from('user')
      .select('id, password')
      .eq('id', userId)
      .limit(1);

    const user = rows?.[0] as { id: string; password: string } | undefined;
    if (!user?.password || !tokenRecuperacionValido(token, user.password)) {
      throw new BadRequestException('El enlace ha caducado o ya se ha usado');
    }

    // ¿Era una cuenta SIN activar? (las de asesoría se activan justo aquí, al elegir contraseña con el enlace
    // de la invitación). Se mira antes de tocar nada, y aparte: si la columna no existe, no rompe la recuperación.
    const { data: antes } = await this.databaseService.getClient()
      .from('user').select('email, name, email_confirmado').eq('id', user.id).limit(1);
    const eraSinActivar = (antes?.[0] as { email_confirmado?: boolean } | undefined)?.email_confirmado === false;

    const { error } = await this.databaseService.getClient()
      .from('user')
      .update({ password: await hashPassword(pass) })
      .eq('id', user.id);
    if (error) throw error;

    // El enlace llegó a su correo, así que el email queda comprobado. Aparte y
    // sin romper nada si la columna aún no existe.
    const { error: errConfirmar } = await this.databaseService.getClient()
      .from('user').update({ email_confirmado: true }).eq('id', user.id);
    if (errConfirmar) console.warn('[restablecerPassword] no se pudo confirmar el email:', errConfirmar.message);

    // Recién activada: le llega la bienvenida oficial, con el enlace para iniciar sesión. Una recuperación
    // de contraseña de una cuenta que ya estaba activa no manda nada.
    if (eraSinActivar) {
      const { email, name } = antes![0] as { email: string; name: string };
      void this.mailService
        .enviarCuentaActivada(email, name ?? '')
        .catch((err) => console.error('[restablecerPassword] no se pudo enviar la bienvenida:', err));
    }

    return { ok: true as const };
  }

  // ───────────────────────────────────────────────────────────────────────────
  // CUENTAS DE ASESORÍA (las crea la admin)
  //
  // «Estoy siendo asesorado» no tiene registro propio: la cuenta la crea María
  // desde /admin/usuarios. Nace sin nada abierto (ninguna `*_suscrito`) y marcada
  // «en sesiones»: María abre la ficha y le asigna la contraseña; le manda un correo (que escribe ella) con su
  // usuario y su contraseña, y la cuenta queda activada cuando entra la primera vez (ver logIn). No se cobra nada.
  // ───────────────────────────────────────────────────────────────────────────
  async crearCuentaAsesorada(data: { name?: string; email?: string; password?: string; telefono?: string; fecha_nacimiento?: string }) {
    const name = (data?.name ?? '').trim();
    const email = normalizaEmail(data?.email);
    if (!name || !email) throw new BadRequestException('Faltan el nombre o el email');
    if (name.length > NOMBRE_ASESORIA_MAX) throw new BadRequestException(`El nombre es demasiado largo (máximo ${NOMBRE_ASESORIA_MAX} caracteres)`);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequestException('El email no es válido');
    // El teléfono es opcional; si se pone, tiene que ser válido y con prefijo de país (+34…).
    if (typeof data?.telefono === 'string' && data.telefono.trim() !== '') {
      const telefono = saneaTelefono(data.telefono);
      if (!telefono) throw new BadRequestException('El teléfono no es válido');
      if (!telefono.startsWith('+')) throw new BadRequestException('El teléfono tiene que llevar el prefijo del país, por ejemplo +34');
    }
    // Los nombres se pueden repetir; el email no.
    const { emailExists } = await this.getNomEmailExist(name, email);
    if (emailExists) throw new ConflictException('Ya hay una cuenta con ese email');

    // La contraseña la escribe María (se la manda a la persona en su correo, que también escribe ella).
    const password = typeof data?.password === 'string' ? data.password : '';
    if (password.length < PASSWORD_MIN) throw new BadRequestException(`La contraseña tiene que tener al menos ${PASSWORD_MIN} caracteres`);
    if (password.length > 100) throw new BadRequestException('La contraseña es demasiado larga');
    const passwordHash = await hashPassword(password);
    const opcionales: Record<string, unknown> = {
      email_confirmado: false, // «sin activar» hasta que entre la primera vez
      en_sesiones: true,
      telefono: saneaTelefono(data?.telefono),
      fecha_nacimiento: saneaFechaNacimiento(data?.fecha_nacimiento),
      comunidad_popup_visto: false,
    };
    const quitadas = new Set<string>();
    let id = randomString();

    for (let intento = 0; intento < 6; intento++) {
      const fila: Record<string, unknown> = { id, name, email, password: passwordHash };
      for (const [col, valor] of Object.entries(opcionales)) {
        if (!quitadas.has(col)) fila[col] = valor;
      }
      const { data: rows, error } = await this.databaseService.getClient()
        .from('user').insert(fila).select('id, name, email');
      if (!error && rows?.length === 1) {
        const creada = rows[0] as { id: string; name: string; email: string };
        // Si la crea María, el consentimiento de salud se da por hecho: se apunta ya, para que a la persona no le salga el popup.
        const { error: errConsent } = await this.databaseService.getClient()
          .from('recorrido_progreso').insert({ user_id: creada.id, disciplina: 'consentimiento-salud', paso_max: 1, updated_at: new Date().toISOString() });
        if (errConsent) console.error('[crearCuentaAsesorada] no se pudo apuntar el consentimiento:', errConsent.message);
        // El correo NO sale solo: María lo escribe (con el usuario y la contraseña) y lo manda ella.
        return { id: creada.id, name: creada.name, email: creada.email };
      }
      if (error?.code === '23505') { id = randomString(); continue; }
      const falta = Object.keys(opcionales).find((col) => !quitadas.has(col) && String(error?.message ?? '').includes(col));
      if (falta) {
        console.warn(`[crearCuentaAsesorada] la columna "${falta}" no existe (falta correr su SQL de backend/sql). Creo la cuenta sin ella.`);
        quitadas.add(falta);
        intento--;
        continue;
      }
      throw error ?? new Error('El insert de usuario no devolvió la fila esperada');
    }
    throw new ConflictException('No se pudo generar un id de usuario único');
  }

  /**
   * La persona de LECTURA ASTRAL: quien ha pedido (o a quien María le abre) la carta de su lectura. NO es una cuenta: es
   * una fila de `lectura_cliente` (tabla propia, separada de `user`) con un id `lec_…`. No tiene contraseña: su único
   * acceso es el enlace del correo que le manda María cuando la carta está escrita; `clave` es el secreto que firma ese
   * enlace. Si ya hay una persona con ese email, se reutiliza tal cual.
   */
  async crearCuentaLectura(data: { name: string; email: string }): Promise<{ id: string; existente: boolean }> {
    const nombre = (data?.name ?? '').trim().slice(0, NOMBRE_ASESORIA_MAX);
    const email = normalizaEmail(data?.email);
    if (!nombre || !email) throw new BadRequestException('Faltan el nombre o el email');
    const db = this.databaseService.getClient();

    const { data: ya } = await db.from('lectura_cliente').select('id').ilike('email', emailExacto(email)).limit(1);
    if (ya?.[0]) return { id: (ya[0] as { id: string }).id, existente: true };

    const clave = `${randomString()}${randomString()}${randomString()}`;
    let id = `${PREFIJO_LECTURA}${randomString()}`;
    for (let intento = 0; intento < 6; intento++) {
      const { error } = await db.from('lectura_cliente').insert({ id, nombre, email, clave });
      if (!error) return { id, existente: false };
      if (error.code === '23505') { id = `${PREFIJO_LECTURA}${randomString()}`; continue; }
      throw error;
    }
    throw new ConflictException('No se pudo generar un id único');
  }

  /** La persona de lectura `id` (o null). */
  async getClienteLectura(id: string): Promise<{ id: string; nombre: string; email: string; clave: string } | null> {
    if (!esIdLectura(id)) return null;
    const { data } = await this.databaseService.getClient().from('lectura_cliente').select('id, nombre, email, clave').eq('id', id).maybeSingle();
    return (data as { id: string; nombre: string; email: string; clave: string } | null) ?? null;
  }

  /**
   * El correo de acceso de la persona de lectura: el texto lo escribe María y el botón es la LLAVE (no hay contraseña).
   * Devuelve si el correo ha salido de verdad; si sale, se apunta cuándo.
   */
  async enviarAccesoLectura(id: string, datos: { asunto?: string; texto?: string }): Promise<boolean> {
    const cliente = await this.getClienteLectura(id);
    if (!cliente) throw new NotFoundException('Esa persona no existe');
    const asunto = (datos?.asunto ?? '').trim();
    const texto = (datos?.texto ?? '').trim();
    if (!asunto || !texto) throw new BadRequestException('Faltan el asunto o el texto del correo');
    const enlace = `${webParaCorreos()}/acceso?token=${encodeURIComponent(crearTokenAccesoLectura(cliente.id, cliente.clave))}`;
    let salio = false;
    try {
      salio = (await this.mailService.enviarCorreoEditable({ para: cliente.email, asunto, texto, boton: { href: enlace, label: 'Entrar a mi carta' } })) === true;
    } catch (err) {
      console.error('[acceso-lectura] no se pudo enviar el correo:', err);
    }
    if (salio) {
      await this.databaseService.getClient().from('lectura_cliente').update({ acceso_enviado_at: new Date().toISOString() }).eq('id', cliente.id);
      // Si le manda el acceso es que la carta está hecha: su pedido pasa a «Lista» (en /admin/lecturas se ve de un vistazo).
      await this.databaseService.getClient().from('lectura_pedido').update({ estado: 'lista' }).eq('cliente_id', cliente.id);
    }
    return salio;
  }

  /** Entrar con el enlace del correo (persona de lectura): devuelve un token de sesión y lo justo de la persona. */
  async entrarConEnlaceLectura(token: string) {
    const uid = leerUserIdDeToken(token);
    const nope = () => new ForbiddenException({ statusCode: 403, code: "ENLACE_NO_VALIDO", message: "El enlace no es válido" });
    if (!uid || !esIdLectura(uid)) throw nope();
    const cliente = await this.getClienteLectura(uid);
    if (!cliente?.clave || !tokenAccesoLecturaValido(token, cliente.clave)) throw nope();
    await this.databaseService.getClient().from('lectura_cliente').update({ ultimo_acceso_at: new Date().toISOString() }).eq('id', cliente.id);
    const jwt = this.authService.generateToken(cliente.id, cliente.email);
    return { token: jwt, user: this.perfilDeLectura(cliente) };
  }

  /** Lo que se dice de una persona de lectura donde se pide «el usuario»: sin foto, sin cuenta. */
  perfilDeLectura(c: { id: string; nombre: string; email: string }) {
    return { id: c.id, name: c.nombre, email: c.email, img: null, solo_lectura: true, metodo_suscrito: true };
  }

  /**
   * El correo de acceso de una cuenta real: el texto lo escribe María (con el usuario y la contraseña) y sale con el
   * botón «Entrar a mi cuenta». Si viene `contrasena`, se pone como la contraseña de la cuenta antes de enviar (solo en
   * cuentas «en sesiones»): así el correo y la cuenta dicen lo mismo.
   */
  async enviarCorreoCuenta(userId: string, datos: { asunto?: string; texto?: string; contrasena?: string }) {
    if (esIdLectura(userId)) throw new BadRequestException('Esa persona es de lectura: su correo se manda desde Lecturas');
    const asunto = (datos?.asunto ?? '').trim();
    const texto = (datos?.texto ?? '').trim();
    if (!asunto || !texto) throw new BadRequestException('Faltan el asunto o el texto del correo');
    const db = this.databaseService.getClient();
    const { data: rows } = await db.from('user').select('id, email, en_sesiones').eq('id', userId).limit(1);
    const u = rows?.[0] as { id: string; email: string; en_sesiones?: boolean } | undefined;
    if (!u) throw new NotFoundException('Esa cuenta no existe');
    if (typeof datos.contrasena === 'string' && datos.contrasena !== '') {
      if (u.en_sesiones !== true) throw new ConflictException('Solo se puede cambiar la contraseña de una cuenta creada por ti');
      if (datos.contrasena.length < PASSWORD_MIN) throw new BadRequestException(`La contraseña tiene que tener al menos ${PASSWORD_MIN} caracteres`);
      const { error } = await db.from('user').update({ password: await hashPassword(datos.contrasena) }).eq('id', u.id);
      if (error) throw new InternalServerErrorException('No se pudo cambiar la contraseña');
    }
    let correoEnviado = false;
    try {
      correoEnviado = (await this.mailService.enviarCorreoEditable({
        para: u.email,
        asunto,
        texto,
        boton: { href: `${webParaCorreos()}/logIn`, label: 'Entrar a mi cuenta' },
      })) === true;
    } catch (err) {
      console.error('[correo-cuenta] no se pudo enviar el correo:', err);
    }
    return { id: u.id, correoEnviado };
  }

  async getUser() {
    const { data } = await this.databaseService.getClient()
      .from('user')
      .select('*');
    return data;
  }

  // --------- Cuentas para las listas del panel admin ---------
  // Antes solo devolvía a quien tuviera `metodo_suscrito`, y eso dejaba fuera a
  // quien entra por acceso libre o ha pagado otra disciplina: si esa persona
  // mandaba su solicitud de carta, no aparecía en la lista por ningún lado.
  // Ahora vienen todas las cuentas con sus ocho flags y sus fechas de compra, y
  // es el panel el que marca «pagada / sin pagar» de la disciplina que se está
  // mirando y pone arriba a quien la tiene.
  async getRecorridoUsers() {
    const client = this.databaseService.getClient();
    const flags = DISCIPLINAS_ORDEN.map((k) => `${k}_suscrito`).join(', ');
    const fechas = DISCIPLINAS_ORDEN.map((k) => `${k}_fecha_compra`).join(', ');

    const consulta = (select: string) =>
      client.from('user').select(select).order('name', { ascending: true }).limit(500);

    // Si alguna columna aún no existe (falta el ALTER TABLE de esa disciplina),
    // caemos a menos datos en vez de quedarnos sin lista.
    const conFechas = await consulta(`id, name, email, img, ${flags}, ${fechas}`);
    if (!conFechas.error) return conFechas.data ?? [];

    const soloFlags = await consulta(`id, name, email, img, ${flags}`);
    if (!soloFlags.error) return soloFlags.data ?? [];

    const { data } = await consulta('id, name, email, img');
    return data ?? [];
  }

  // --------- TODOS los usuarios, con sus disciplinas (panel de accesos) ---------
  // A diferencia de getRecorridoUsers (que solo lista a quien ya entró en el
  // recorrido), aquí hacen falta TODAS las cuentas: para regalar el acceso a
  // alguien que todavía no ha pagado nada hay que poder encontrarlo.
  // El buscador del panel filtra en el cliente, así que aquí basta con devolver
  // la lista completa ordenada (tope de 500 para no traer nunca una respuesta
  // enorme; si algún día se pasa de ahí, habrá que buscar en servidor).
  async getTodosUsuarios() {
    const client = this.databaseService.getClient();

    const consulta = (select: string) =>
      client.from('user').select(select).order('name', { ascending: true }).limit(500);

    // La tabla del panel quiere además el teléfono, la edad (fecha_nacimiento), la
    // marca de «en sesiones» (sql/user-en-sesiones.sql), la fecha de creación
    // (sql/user-created-at.sql, para ordenar por recientes), si la cuenta está
    // activada (email_confirmado), `premium_hasta` (sql/user-premium.sql) y las
    // fechas de compra. Si alguna columna aún no existe, se quita SOLA esa y se
    // repite con las demás: antes una cascada de consultas fijas hacía que faltar
    // `created_at` tirara también `telefono` y `email_confirmado`, y entonces el
    // panel enseñaba como «Activada» una cuenta que no lo estaba.
    let opcionales = [
      'telefono', 'fecha_nacimiento', 'en_sesiones', 'created_at', 'email_confirmado', 'premium_hasta',
      ...DISCIPLINAS_ORDEN.map((k) => `${k}_suscrito`),
      ...DISCIPLINAS_ORDEN.map((k) => `${k}_fecha_compra`),
    ];
    for (let intento = 0; intento <= opcionales.length; intento++) {
      const r = await consulta(['id', 'name', 'email', 'img', ...opcionales].join(', '));
      if (!r.error) return r.data ?? [];
      const mensaje = String(r.error.message ?? '');
      // La columna que nombra el error (la más larga, por si una contiene a otra).
      const falta = opcionales.filter((c) => mensaje.includes(c)).sort((x, y) => y.length - x.length)[0];
      if (!falta) break;
      console.warn(`[user.service] getTodosUsuarios: la columna "${falta}" no existe (falta correr su SQL de backend/sql). La lista sale sin ella.`);
      opcionales = opcionales.filter((c) => c !== falta);
    }
    const { data } = await consulta('id, name, email, img');
    return data ?? [];
  }

  // --------- Marca de «en sesiones conmigo» (panel admin) ---------
  // Enciende o apaga la marca que hace salir el botón «Diario de terapias» en la
  // tabla de usuarios. Si la columna no existe todavía (falta correr
  // sql/user-en-sesiones.sql), se avisa en claro en vez de fallar en silencio.
  async setEnSesiones(id: string, enSesiones: boolean) {
    await this.getUserById(id); // 404 si la cuenta no existe
    const { error } = await this.databaseService.getClient()
      .from('user')
      .update({ en_sesiones: enSesiones })
      .eq('id', id);
    if (error) {
      console.warn(`[user.service] setEnSesiones ${enSesiones} falló (¿columna sin crear?):`, error.message);
      throw new ConflictException(
        'No se pudo guardar la marca de sesiones (¿falta correr sql/user-en-sesiones.sql?)',
      );
    }
    return { id, en_sesiones: enSesiones };
  }

  // --------- Abrir o cerrar acceso a una cuenta (panel admin) ---------
  // Marca las disciplinas como suscritas SIN pasar por Stripe. Solo lo puede
  // llamar el controlador tras JwtAuthGuard + AdminGuard, así que no es una vía
  // para que un usuario se desbloquee a sí mismo.
  //
  // Cada disciplina va SUELTA: abrir una NO arrastra a las anteriores, porque el
  // recorrido no obliga a un orden (se puede empezar por donde se quiera). Con
  // 'all' se abren —o se cierran— las ocho de golpe.
  async concederAcceso(id: string, disciplina: DisciplinaKey | 'all' = 'all', abierta = true) {
    if (disciplina !== 'all' && !DISCIPLINAS_ORDEN.includes(disciplina)) {
      throw new ConflictException('Disciplina desconocida');
    }

    await this.getUserById(id); // 404 si la cuenta no existe
    const claves = disciplina === 'all' ? DISCIPLINAS_ORDEN : [disciplina];
    for (const key of claves) {
      await this.setSuscripcion(id, key, abierta);
    }
    return await this.getUserById(id);
  }

  // --------- Quitar el acceso concedido (panel admin) ---------
  // Cierra TODAS las disciplinas de esa cuenta. Se usa para retirar un acceso
  // regalado; ojo, si la persona había pagado de verdad también se lo quita.
  async revocarAcceso(id: string) {
    await this.getUserById(id);
    for (const key of DISCIPLINAS_ORDEN) {
      await this.setSuscripcion(id, key, false);
    }
    return await this.getUserById(id);
  }

  // Abre o cierra UNA disciplina. Va columna a columna (no en un único update)
  // para que, si alguna *_suscrito todavía no está migrada, solo se pierda esa y
  // no el resto — el mismo criterio que los marcarSuscrito*.
  private async setSuscripcion(id: string, key: DisciplinaKey, abierta: boolean) {
    const { error } = await this.databaseService.getClient()
      .from('user')
      .update({
        [`${key}_suscrito`]: abierta,
        [`${key}_fecha_compra`]: abierta ? new Date().toISOString() : null,
      })
      .eq('id', id);
    if (error) {
      console.warn(`[user.service] setSuscripcion ${key}=${abierta} falló (¿columnas no creadas?):`, error.message);
    }
  }

  // --------- Contenido premium (Podcasts y Reels) ---------
  // Aparte de las disciplinas: lo premium va en su propia consulta para que, si las columnas aún
  // no existen (sql/user-premium.sql sin correr), el resto de /user/me no se rompa.
  // El acceso lo da `premium_hasta`: cada pago de 5 € lo alarga un mes.
  async getPremium(id: string) {
    const { data, error } = await this.databaseService.getClient()
      .from('user')
      .select('premium_hasta, premium_avisos_elegidos, premium_aviso_email, premium_aviso_whatsapp')
      .eq('id', id)
      .single();
    if (error || !data) {
      console.warn('[user.service] premium_* no se pudo leer (¿columnas no creadas?):', error?.message);
      return { activo: false, hasta: null as string | null, avisosElegidos: false, avisoEmail: true, avisoWhatsapp: false };
    }
    const d = data as any;
    return {
      activo: !!d.premium_hasta && new Date(d.premium_hasta).getTime() > Date.now(),
      hasta: (d.premium_hasta ?? null) as string | null,
      avisosElegidos: d.premium_avisos_elegidos === true,
      avisoEmail: d.premium_aviso_email !== false,
      avisoWhatsapp: d.premium_aviso_whatsapp === true,
    };
  }

  // --------- Obtener usuario por ID ---------
  async getUserById(id: string) {
    if (esIdLectura(id)) {
      const c = await this.getClienteLectura(id);
      if (c) return this.perfilDeLectura(c) as any;
    }
    // Intento 1: con las columnas de todas las disciplinas (cabala_*/nutricion_*/
    // fisiologia_* pueden no existir todavía si está pendiente el ALTER TABLE →
    // caemos a los intentos siguientes).
    const full = await this.databaseService.getClient()
      .from('user')
      .select('id, name, email, img, trato, metodo_suscrito, metodo_fecha_compra, psicologia_suscrito, psicologia_fecha_compra, ayurveda_suscrito, ayurveda_fecha_compra, tcm_suscrito, tcm_fecha_compra, fisiologia_suscrito, fisiologia_fecha_compra, nutricion_suscrito, nutricion_fecha_compra, cabala_suscrito, cabala_fecha_compra, cultura_suscrito, cultura_fecha_compra')
      .eq('id', id)
      .single();
    if (full.data) return full.data;

    // Intento 1-: sin cultura_* (por si aún no se ha migrado esa columna) para no
    // perder el resto de flags que sí existen.
    const conCabala = await this.databaseService.getClient()
      .from('user')
      .select('id, name, email, img, metodo_suscrito, metodo_fecha_compra, psicologia_suscrito, psicologia_fecha_compra, ayurveda_suscrito, ayurveda_fecha_compra, tcm_suscrito, tcm_fecha_compra, fisiologia_suscrito, fisiologia_fecha_compra, nutricion_suscrito, nutricion_fecha_compra, cabala_suscrito, cabala_fecha_compra')
      .eq('id', id)
      .single();
    if (conCabala.data) return conCabala.data;

    // Intento 1·: sin cabala_* (por si aún no se ha migrado esa columna) para no
    // perder el resto de flags que sí existen.
    const conNutricion = await this.databaseService.getClient()
      .from('user')
      .select('id, name, email, img, metodo_suscrito, metodo_fecha_compra, psicologia_suscrito, psicologia_fecha_compra, ayurveda_suscrito, ayurveda_fecha_compra, tcm_suscrito, tcm_fecha_compra, fisiologia_suscrito, fisiologia_fecha_compra, nutricion_suscrito, nutricion_fecha_compra')
      .eq('id', id)
      .single();
    if (conNutricion.data) return conNutricion.data;

    // Intento 1a: sin nutricion_* (por si aún no se ha migrado esa columna) para no
    // perder el resto de flags que sí existen.
    const conFisio = await this.databaseService.getClient()
      .from('user')
      .select('id, name, email, img, metodo_suscrito, metodo_fecha_compra, psicologia_suscrito, psicologia_fecha_compra, ayurveda_suscrito, ayurveda_fecha_compra, tcm_suscrito, tcm_fecha_compra, fisiologia_suscrito, fisiologia_fecha_compra')
      .eq('id', id)
      .single();
    if (conFisio.data) return conFisio.data;

    // Intento 1b: sin fisiologia_* (por si aún no se ha migrado esa columna) para no
    // perder el resto de flags que sí existen.
    const conTcm = await this.databaseService.getClient()
      .from('user')
      .select('id, name, email, img, metodo_suscrito, metodo_fecha_compra, psicologia_suscrito, psicologia_fecha_compra, ayurveda_suscrito, ayurveda_fecha_compra, tcm_suscrito, tcm_fecha_compra')
      .eq('id', id)
      .single();
    if (conTcm.data) return conTcm.data;

    // Intento 2: sin ayurveda_* (por si aún no se ha migrado esa columna) para no
    // perder los flags de metodo/psicologia que sí existen.
    const conPsico = await this.databaseService.getClient()
      .from('user')
      .select('id, name, email, img, metodo_suscrito, metodo_fecha_compra, psicologia_suscrito, psicologia_fecha_compra')
      .eq('id', id)
      .single();
    if (conPsico.data) return conPsico.data;

    // Fallback final si las columnas de suscripción aún no existen.
    const { data, error } = await this.databaseService.getClient()
      .from('user')
      .select('id, name, email, img')
      .eq('id', id)
      .single();
    if (error || !data) throw new NotFoundException('Usuario no encontrado');
    return data;
  }

  // --------- Actualizar usuario ---------
  async updateUser(id: string, body: UpdateUser, esAdmin = false) {
    // En una cuenta de asesoría (`en_sesiones`) la persona cambia ella misma su nombre, su email, su
    // teléfono y su contraseña. Lo que NO puede tocar son los datos de su carta astral (aquí, la fecha de
    // nacimiento): esos los fija María.
    if (!esAdmin && ['fecha_nacimiento'].some((k) => k in body)) {
      const { data } = await this.databaseService.getClient()
        .from('user').select('en_sesiones').eq('id', id).maybeSingle();
      if ((data as { en_sesiones?: boolean } | null)?.en_sesiones === true) {
        throw new ForbiddenException('Los datos de tu carta astral los modifica María. Escríbele si hay que cambiar alguno.');
      }
    }
    const updates: Record<string, string | null> = {};
    // Opcionales: vacío = quitarlo (quitar la fecha apaga la felicitación).
    if ('telefono' in body) updates.telefono = saneaTelefono(body.telefono);
    if ('fecha_nacimiento' in body) updates.fecha_nacimiento = saneaFechaNacimiento(body.fecha_nacimiento);
    if (body.name) {
      // Los nombres de las cuentas de asesoría salen en el header: los que pone María llevan tope. Lo que la persona
      // cambia desde «Mi cuenta» no se corta (el header lo recorta con puntos suspensivos si no cabe).
      if (esAdmin && body.name.trim().length > NOMBRE_ASESORIA_MAX) {
        throw new BadRequestException(`El nombre es demasiado largo (máximo ${NOMBRE_ASESORIA_MAX} caracteres)`);
      }
      updates.name = body.name;
    }
    if (body.email) updates.email = normalizaEmail(body.email);

    // El nombre puede coincidir con el de otra cuenta (el login prueba la
    // contraseña contra todas las que lo tienen); el EMAIL no: identifica a la cuenta.
    const db = this.databaseService.getClient();
    if (updates.email) {
      const { data } = await db.from('user').select('id').ilike('email', emailExacto(updates.email)).limit(5);
      if ((data ?? []).some((u: any) => u.id !== id)) {
        throw new ConflictException('El email ya está registrado');
      }
    }
    if (body.password) {
      if (body.password.length < PASSWORD_MIN) {
        throw new BadRequestException(`La contraseña tiene que tener al menos ${PASSWORD_MIN} caracteres`);
      }
      updates.password = await hashPassword(body.password);
    }
    // `trato`: se acepta también el null (quitar la preferencia), así que se
    // mira si viene la clave, no si el valor es «truthy».
    if ('trato' in body) updates.trato = saneaTrato(body.trato);

    const { data, error } = await this.databaseService.getClient()
      .from('user')
      .update(updates)
      .eq('id', id)
      .select('id, name, email, img')
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Los datos de sql/user-telefono-cumple.sql, aparte de getUserById (que ya
   * tiene su cascada de respaldos por columnas de disciplina). Si las columnas
   * no existen todavía, devuelve {} y /me sigue como siempre.
   */
  async getPerfilExtra(id: string): Promise<Record<string, unknown>> {
    const db = this.databaseService.getClient();
    // `en_sesiones` (sql/user-en-sesiones.sql) dice si es una cuenta de asesoría: sus
    // datos personales los fija María y la persona solo los ve. Si esa columna aún
    // no existe, se pide sin ella para no perder el resto.
    // `solo_lectura` (sql/user-solo-lectura.sql): la cuenta «solo carta». Sin ella, /user/me no lo decía y a esa cuenta
    // se le abrían todas las disciplinas y no se la mandaba a su Astrología.
    const conSolo = await db.from('user')
      .select('telefono, fecha_nacimiento, comunidad_popup_visto, en_sesiones, solo_lectura')
      .eq('id', id).maybeSingle();
    if (!conSolo.error && conSolo.data) return conSolo.data;
    const con = await db.from('user')
      .select('telefono, fecha_nacimiento, comunidad_popup_visto, en_sesiones')
      .eq('id', id).maybeSingle();
    if (!con.error && con.data) return con.data;
    const sin = await db.from('user')
      .select('telefono, fecha_nacimiento, comunidad_popup_visto')
      .eq('id', id).maybeSingle();
    if (sin.error || !sin.data) return {};
    return sin.data;
  }

  /** Apunta que ya ha visto el popup de la comunidad (sale una sola vez). */
  async marcarComunidadPopupVisto(id: string) {
    const { error } = await this.databaseService.getClient()
      .from('user').update({ comunidad_popup_visto: true }).eq('id', id);
    if (error) console.warn('[comunidad] no se pudo marcar el popup como visto:', error.message);
    return { ok: true as const };
  }

  // --------- Regalo de cumpleaños ---------

  /** Año en que ya usó el 50 % (null si nunca, o si la columna no existe aún). */
  async getCumpleDescuentoUsado(id: string): Promise<number | null> {
    const { data } = await this.databaseService.getClient()
      .from('user').select('cumple_descuento_usado_anio').eq('id', id).maybeSingle();
    return (data as any)?.cumple_descuento_usado_anio ?? null;
  }

  async marcarCumpleDescuentoUsado(id: string, anio: number) {
    const { error } = await this.databaseService.getClient()
      .from('user').update({ cumple_descuento_usado_anio: anio }).eq('id', id);
    if (error) console.error('[cumple] no se pudo marcar el descuento como usado:', error.message);
  }

  // --------- Login con Google (encontrar o crear) ---------
  async findOrCreateGoogleUser({ email: emailGoogle, name, img }: { email: string; name: string; img: string | null }) {
    const email = normalizaEmail(emailGoogle);
    // Buscar usuario existente por email (sin traer el hash de contraseña)
    const { data: existing } = await this.databaseService.getClient()
      .from('user')
      .select('id, name, email, img')
      .ilike('email', emailExacto(email));

    if (existing && existing.length > 0) {
      const user = existing[0];
      // Google ya ha comprobado el correo: si la cuenta era de contraseña y
      // estaba sin confirmar, queda confirmada.
      const { error: errConfirmar } = await this.databaseService.getClient()
        .from('user').update({ email_confirmado: true }).eq('id', user.id).eq('email_confirmado', false);
      if (errConfirmar) console.warn('[google] no se pudo confirmar el email:', errConfirmar.message);
      const token = this.authService.generateToken(user.id, user.email);
      return { token, user };
    }

    // Crear nuevo usuario — manejar conflicto de nombre
    let finalName = name;
    const { data: nameCheck } = await this.databaseService.getClient()
      .from('user')
      .select('id')
      .eq('name', finalName);
    if ((nameCheck?.length ?? 0) > 0) {
      finalName = `${name}_g`;
    }

    // Contraseña aleatoria (el usuario de Google nunca la usará)
    const dummyPass = await hashPassword(randomString());

    let id = randomString();
    // Sin la columna (SQL sin correr) se crea sin ella y no sale el popup.
    let conPopup = true;

    // Reintento acotado solo ante colisión de id (23505).
    for (let intento = 0; intento < 5; intento++) {
      try {
        const { data: rows, error } = await this.databaseService.getClient()
          .from('user')
          .insert({ id, name: finalName, email, password: dummyPass, img: img ?? null, ...(conPopup ? { comunidad_popup_visto: false } : {}) })
          .select('id, name, email, img');

        if (error) throw error;

        if (rows && rows.length === 1) {
          const token = this.authService.generateToken(rows[0].id, rows[0].email);
          // Cuenta nueva (arriba se ha devuelto ya si existía), así que también
          // le llega su enlace de acceso guardado.
          this.enviarBienvenidaSinBloquear(rows[0].email, rows[0].name, true);
          return { token, user: rows[0] };
        }
        throw new Error('El insert de usuario (Google) no devolvió la fila esperada');
      } catch (error: any) {
        if (error.code === '23505') {
          id = randomString();
          continue;
        }
        if (conPopup && String(error?.message ?? '').includes('comunidad_popup_visto')) {
          conPopup = false;
          continue;
        }
        throw error;
      }
    }

    throw new ConflictException('No se pudo generar un id de usuario único');
  }

  // --------- Marcar usuario como suscrito al Método ---------
  async marcarSuscritoMetodo(id: string) {
    // Intenta persistir el estado en BD. Si las columnas metodo_* aún no existen
    // (ALTER TABLE pendiente), no rompe el flujo: solo envía el email y devuelve
    // los datos básicos del usuario.
    const tryUpdate = await this.databaseService.getClient()
      .from('user')
      .update({
        metodo_suscrito: true,
        metodo_fecha_compra: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id, name, email')
      .single();

    if (tryUpdate.error) {
      console.warn('[user.service] update metodo_* falló (¿columnas no creadas?):', tryUpdate.error.message);
      // Fallback: leer datos básicos del usuario para poder enviar email igualmente.
      const { data, error } = await this.databaseService.getClient()
        .from('user')
        .select('id, name, email')
        .eq('id', id)
        .single();
      if (error || !data) throw new NotFoundException('Usuario no encontrado');
      return data;
    }

    if (!tryUpdate.data) throw new NotFoundException('Usuario no encontrado');
    return tryUpdate.data;
  }

  // --------- Marcar usuario como suscrito a Psicología (2ª disciplina) ---------
  async marcarSuscritoPsicologia(id: string) {
    // Mismo patrón que marcarSuscritoMetodo: si las columnas psicologia_* aún no
    // existen (ALTER TABLE pendiente), no rompe el flujo.
    const tryUpdate = await this.databaseService.getClient()
      .from('user')
      .update({
        psicologia_suscrito: true,
        psicologia_fecha_compra: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id, name, email')
      .single();

    if (tryUpdate.error) {
      console.warn('[user.service] update psicologia_* falló (¿columnas no creadas?):', tryUpdate.error.message);
      const { data, error } = await this.databaseService.getClient()
        .from('user')
        .select('id, name, email')
        .eq('id', id)
        .single();
      if (error || !data) throw new NotFoundException('Usuario no encontrado');
      return data;
    }

    if (!tryUpdate.data) throw new NotFoundException('Usuario no encontrado');
    return tryUpdate.data;
  }

  // --------- Marcar usuario como suscrito a Ayurveda (3ª disciplina) ---------
  async marcarSuscritoAyurveda(id: string) {
    // Mismo patrón que marcarSuscritoPsicologia: si las columnas ayurveda_* aún
    // no existen (ALTER TABLE pendiente), no rompe el flujo.
    const tryUpdate = await this.databaseService.getClient()
      .from('user')
      .update({
        ayurveda_suscrito: true,
        ayurveda_fecha_compra: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id, name, email')
      .single();

    if (tryUpdate.error) {
      console.warn('[user.service] update ayurveda_* falló (¿columnas no creadas?):', tryUpdate.error.message);
      const { data, error } = await this.databaseService.getClient()
        .from('user')
        .select('id, name, email')
        .eq('id', id)
        .single();
      if (error || !data) throw new NotFoundException('Usuario no encontrado');
      return data;
    }

    if (!tryUpdate.data) throw new NotFoundException('Usuario no encontrado');
    return tryUpdate.data;
  }

  // --------- Marcar usuario como suscrito a Medicina China (4ª disciplina) ---------
  async marcarSuscritoTcm(id: string) {
    // Mismo patrón que marcarSuscritoAyurveda: si las columnas tcm_* aún no
    // existen (ALTER TABLE pendiente), no rompe el flujo.
    const tryUpdate = await this.databaseService.getClient()
      .from('user')
      .update({
        tcm_suscrito: true,
        tcm_fecha_compra: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id, name, email')
      .single();

    if (tryUpdate.error) {
      console.warn('[user.service] update tcm_* falló (¿columnas no creadas?):', tryUpdate.error.message);
      const { data, error } = await this.databaseService.getClient()
        .from('user')
        .select('id, name, email')
        .eq('id', id)
        .single();
      if (error || !data) throw new NotFoundException('Usuario no encontrado');
      return data;
    }

    if (!tryUpdate.data) throw new NotFoundException('Usuario no encontrado');
    return tryUpdate.data;
  }

  // --------- Marcar usuario como suscrito a Fisiología (5ª disciplina) ---------
  async marcarSuscritoFisiologia(id: string) {
    // Mismo patrón que marcarSuscritoTcm: si las columnas fisiologia_* aún no
    // existen (ALTER TABLE pendiente), no rompe el flujo.
    const tryUpdate = await this.databaseService.getClient()
      .from('user')
      .update({
        fisiologia_suscrito: true,
        fisiologia_fecha_compra: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id, name, email')
      .single();

    if (tryUpdate.error) {
      console.warn('[user.service] update fisiologia_* falló (¿columnas no creadas?):', tryUpdate.error.message);
      const { data, error } = await this.databaseService.getClient()
        .from('user')
        .select('id, name, email')
        .eq('id', id)
        .single();
      if (error || !data) throw new NotFoundException('Usuario no encontrado');
      return data;
    }

    if (!tryUpdate.data) throw new NotFoundException('Usuario no encontrado');
    return tryUpdate.data;
  }

  // --------- Marcar usuario como suscrito a Nutrición (6ª disciplina) ---------
  async marcarSuscritoNutricion(id: string) {
    // Mismo patrón que marcarSuscritoFisiologia: si las columnas nutricion_* aún
    // no existen (ALTER TABLE pendiente), no rompe el flujo.
    const tryUpdate = await this.databaseService.getClient()
      .from('user')
      .update({
        nutricion_suscrito: true,
        nutricion_fecha_compra: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id, name, email')
      .single();

    if (tryUpdate.error) {
      console.warn('[user.service] update nutricion_* falló (¿columnas no creadas?):', tryUpdate.error.message);
      const { data, error } = await this.databaseService.getClient()
        .from('user')
        .select('id, name, email')
        .eq('id', id)
        .single();
      if (error || !data) throw new NotFoundException('Usuario no encontrado');
      return data;
    }

    if (!tryUpdate.data) throw new NotFoundException('Usuario no encontrado');
    return tryUpdate.data;
  }

  // --------- Marcar usuario como suscrito a Cábala (7ª disciplina) ---------
  async marcarSuscritoCabala(id: string) {
    // Mismo patrón que marcarSuscritoNutricion: si las columnas cabala_* aún no
    // existen (ALTER TABLE pendiente), no rompe el flujo.
    const tryUpdate = await this.databaseService.getClient()
      .from('user')
      .update({
        cabala_suscrito: true,
        cabala_fecha_compra: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id, name, email')
      .single();

    if (tryUpdate.error) {
      console.warn('[user.service] update cabala_* falló (¿columnas no creadas?):', tryUpdate.error.message);
      const { data, error } = await this.databaseService.getClient()
        .from('user')
        .select('id, name, email')
        .eq('id', id)
        .single();
      if (error || !data) throw new NotFoundException('Usuario no encontrado');
      return data;
    }

    if (!tryUpdate.data) throw new NotFoundException('Usuario no encontrado');
    return tryUpdate.data;
  }

  // --------- Marcar usuario como suscrito a Cultura (8ª disciplina) ---------
  async marcarSuscritoCultura(id: string) {
    // Mismo patrón que marcarSuscritoCabala: si las columnas cultura_* aún no
    // existen (ALTER TABLE pendiente), no rompe el flujo.
    const tryUpdate = await this.databaseService.getClient()
      .from('user')
      .update({
        cultura_suscrito: true,
        cultura_fecha_compra: new Date().toISOString(),
      })
      .eq('id', id)
      .select('id, name, email')
      .single();

    if (tryUpdate.error) {
      console.warn('[user.service] update cultura_* falló (¿columnas no creadas?):', tryUpdate.error.message);
      const { data, error } = await this.databaseService.getClient()
        .from('user')
        .select('id, name, email')
        .eq('id', id)
        .single();
      if (error || !data) throw new NotFoundException('Usuario no encontrado');
      return data;
    }

    if (!tryUpdate.data) throw new NotFoundException('Usuario no encontrado');
    return tryUpdate.data;
  }

  // --------- Eliminar usuario ---------
  // Borra la cuenta y TODOS los datos relacionados con ese usuario:
  // sus filas en cada tabla de disciplina/recorrido, sus reservas de llamada
  // y su foto de perfil en el bucket de storage. La fila de `user` se borra al
  // final. Cada borrado es best-effort: si una tabla falla, se registra el
  // error pero se continúa con las demás para no dejar datos huérfanos.
  async deleteUser(id: string, password?: string) {
    const user = await this.leerCuentaParaBorrar(id);

    // Confirmación de seguridad: para eliminar la cuenta hay que introducir la
    // contraseña correcta (además de escribir «BORRAR» en el cliente).
    if (!password?.trim()) {
      throw new ConflictException('Debes introducir tu contraseña para eliminar la cuenta');
    }
    const coincide = user.password ? await comparePassword(password, user.password) : false;
    if (!coincide) {
      throw new ConflictException('La contraseña es errónea');
    }

    return await this.borrarCuentaYDatos(id, user);
  }

  // --------- Eliminar usuario DESDE EL PANEL DE ADMIN ---------
  /**
   * Borra la cuenta de otra persona desde /admin/accesos. Aquí no se pide
   * contraseña porque quien borra no es la dueña de la cuenta, así que el
   * permiso lo da el `AdminGuard` (email en ADMIN_EMAILS + contraseña de
   * administración ya verificada). Dos cerrojos, porque esto no tiene vuelta:
   *  · no puedes borrarte a ti misma desde el panel (eso va en «Mi cuenta»);
   *  · no se puede borrar una cuenta de administración, o un despiste te deja
   *    sin panel para siempre.
   */
  async deleteUserComoAdmin(id: string, adminUserId: string) {
    if (id === adminUserId) {
      throw new ConflictException(
        'No puedes borrar tu propia cuenta desde el panel: hazlo desde «Mi cuenta».',
      );
    }
    const user = await this.leerCuentaParaBorrar(id);
    if (isAdminEmail(user.email)) {
      throw new ConflictException(
        'Esa cuenta es de administración: sácala de ADMIN_EMAILS antes de borrarla.',
      );
    }
    return await this.borrarCuentaYDatos(id, user);
  }

  /**
   * Lee email, foto y hash de contraseña ANTES de borrar la fila de usuario:
   * algunas tablas (bookings) se relacionan por email, la foto vive en storage
   * y el hash hace falta para confirmar la identidad cuando borra la dueña.
   */
  private async leerCuentaParaBorrar(id: string) {
    const db = this.databaseService.getClient();
    const { data: userRows } = await db
      .from('user')
      .select('email, img, password')
      .eq('id', id);
    const user = userRows?.[0] as { email?: string; img?: string; password?: string } | undefined;
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  /** Borrado real: datos de todas las tablas, reservas, foto y la fila `user`. */
  private async borrarCuentaYDatos(
    id: string,
    user: { email?: string; img?: string },
  ) {
    const db = this.databaseService.getClient();

    // Tablas con datos del usuario, cada una con su columna identificadora.
    // (Los nombres de columna difieren entre tablas: user_id, userId, userid, idUser…)
    const relatedTables: { table: string; column: string }[] = [
      { table: 'metodo_psicologia', column: 'user_id' },
      { table: 'psicologia_des', column: 'user_id' },
      { table: 'metodo_astrologia', column: 'user_id' },
      { table: 'metodo_ayurveda', column: 'user_id' },
      { table: 'metodo_tcm', column: 'user_id' },
      { table: 'metodo_fisiologia', column: 'user_id' },
      { table: 'metodo_nutricion', column: 'user_id' },
      { table: 'metodo_cabala', column: 'user_id' },
      { table: 'nota_pagina', column: 'user_id' },
      { table: 'linea_vida', column: 'user_id' },
      { table: 'linea_vida_hito', column: 'user_id' },
      { table: 'linea_vida_marea', column: 'user_id' },
      { table: 'diario_sesion', column: 'user_id' },
      { table: 'recorrido_progreso', column: 'user_id' },
      { table: 'actividad_recurso', column: 'user_id' },
      { table: 'astrologia', column: 'userId' },
      { table: 'ayurveda', column: 'userId' },
      { table: 'ayurveda_respuestas', column: 'user_id' },
      { table: 'nutricion', column: 'userId' },
      { table: 'tcm', column: 'userId' },
      { table: 'tcm_respuestas', column: 'user_id' },
      { table: 'cabala', column: 'idUser' },
      { table: 'fitoterapia', column: 'idUser' },
      { table: 'neuroPsicologia', column: 'userid' },
      { table: 'lectura_pedido', column: 'user_id' },
    ];

    // Borrar de verdad o no borrar: si falla CUALQUIER tabla (salvo que la tabla
    // ni exista, que es una tabla antigua ya retirada) se corta antes de tocar la
    // cuenta, para no dejar datos huérfanos ni decirle a nadie que se borró lo que
    // no se borró (art. 17 RGPD). Es seguro repetirlo: borrar lo ya borrado no falla.
    const fallos: string[] = [];
    const tablaNoExiste = (e: { code?: string; message?: string }) =>
      e.code === '42P01' || e.code === 'PGRST205' || /does not exist|could not find the table/i.test(e.message ?? '');
    const borrar = async (table: string, q: PromiseLike<{ error: any }>) => {
      const { error } = await q;
      if (error && !tablaNoExiste(error)) {
        console.error(`[deleteUser] Error borrando de "${table}" (cuenta ${id}):`, error.message);
        fallos.push(table);
      }
    };

    for (const { table, column } of relatedTables) {
      await borrar(table, db.from(table).delete().eq(column, id));
    }

    // Pagos del contenido premium: el registro del cobro de Stripe se conserva (obligación
    // contable) pero SIN datos personales: fuera el id y el email de la cuenta.
    await borrar('premium_pago', db.from('premium_pago').update({ user_id: null, email: null }).eq('user_id', id));
    if (user?.email) {
      await borrar('premium_pago', db.from('premium_pago').update({ user_id: null, email: null }).ilike('email', user.email.trim()));
    }

    // Participación en el estudio ligada a la cuenta por id (primero sus respuestas).
    {
      const { data: porId } = await db.from('estudio_participante').select('id').eq('user_id', id);
      const ids = (porId ?? []).map((p: { id: string }) => p.id);
      if (ids.length) {
        await borrar('estudio_respuesta', db.from('estudio_respuesta').delete().in('participante_id', ids));
        await borrar('estudio_participante', db.from('estudio_participante').delete().in('id', ids));
      }
    }

    // Reservas de llamada: se relacionan por email, no por id de usuario.
    if (user?.email) {
      await borrar('bookings', db.from('bookings').delete().eq('email', user.email));

      // Lo demás que va por email y no por id: suscripción, reseñas y la
      // participación en el estudio de astrología (primero sus respuestas).
      for (const table of ['suscriptor', 'opinion']) {
        await borrar(table, db.from(table).delete().eq('email', user.email));
      }
      const { data: participantes } = await db
        .from('estudio_participante')
        .select('id')
        .eq('email', user.email.trim().toLowerCase());
      const idsEstudio = (participantes ?? []).map((p: { id: string }) => p.id);
      if (idsEstudio.length) {
        await borrar('estudio_respuesta', db.from('estudio_respuesta').delete().in('participante_id', idsEstudio));
        await borrar('estudio_participante', db.from('estudio_participante').delete().in('id', idsEstudio));
      }
    }

    if (fallos.length) {
      throw new InternalServerErrorException(
        'No se ha podido borrar todo (' + fallos.join(', ') + '). La cuenta sigue activa: inténtalo de nuevo en un momento.',
      );
    }

    // Fotos del genograma que subieron usuarias antes de que se quitaran (ya no
    // se aceptan nuevas; familiares = datos de terceros). En el bucket se
    // llaman `genograma/<userId>-<fecha>.<ext>`, así que basta el prefijo.
    {
      const bucket = db.storage.from('img');
      const { data: fotos, error } = await bucket.list('genograma', { search: `${id}-`, limit: 1000 });
      if (error) {
        console.error('[deleteUser] Error listando fotos del genograma:', error.message);
        fallos.push('storage');
      } else {
        const rutas = (fotos ?? [])
          .filter((f) => f.name.startsWith(`${id}-`))
          .map((f) => `genograma/${f.name}`);
        if (rutas.length) {
          const { error: e } = await bucket.remove(rutas);
          if (e) { console.error('[deleteUser] Error borrando fotos del genograma:', e.message); fallos.push('storage'); }
        }
      }
    }

    // Foto de perfil en el bucket 'img' (si tiene una subida).
    if (user?.img) {
      // La ruta dentro del bucket es lo que va tras '/public/img/'.
      const path = user.img.split('?')[0].split('/public/img/')[1];
      if (path) {
        const { error } = await db.storage.from('img').remove([path]);
        if (error) { console.error('[deleteUser] Error borrando foto de perfil:', error.message); fallos.push('storage'); }
      }
    }

    if (fallos.length) {
      throw new InternalServerErrorException(
        'No se ha podido borrar todo (' + fallos.join(', ') + '). La cuenta sigue activa: inténtalo de nuevo en un momento.',
      );
    }

    // Por último, la propia cuenta.
    const { error } = await db.from('user').delete().eq('id', id);
    if (error) throw error;

    return { message: 'Cuenta y datos relacionados eliminados' };
  }
}
