import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database.service';

const MAX_TEXTO = 20000; // la lista de un año va en un solo texto, una línea por apunte
const TIPOS = ['recuerdo', 'cambio', 'semilla'];

const entero = (v: unknown, min: number, max: number, campo: string): number => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  if (typeof n !== 'number' || !Number.isInteger(n) || n < min || n > max) {
    throw new BadRequestException(`${campo} no válido`);
  }
  return n;
};
const texto = (v: unknown): string => {
  const t = typeof v === 'string' ? v : '';
  if (t.length > MAX_TEXTO) throw new BadRequestException('El texto es demasiado largo');
  return t;
};

export interface Hito { edad: number; tipo: string; recuerdo: string; sintio: string; con_quien: string; tono: number }
export interface Marea { id: string; desde: number; hasta: number; nota: string }

@Injectable()
export class LineaVidaService {
  constructor(private readonly databaseService: DatabaseService) {}

  private get db() {
    return this.databaseService.getClient();
  }

  private falla(donde: string, error: { message?: string }): never {
    console.warn(`[lineaVida.${donde}] error:`, error.message);
    throw new ConflictException('No se pudo guardar (¿falta correr backend/sql/linea-vida.sql?)');
  }

  /** Edad que sale de la fecha de nacimiento de la carta astral de la persona (null si aún no la ha dado). */
  private async nacimientoDeCarta(userId: string): Promise<{ edad: number; anio: number } | null> {
    const r = await this.db.from('metodo_astrologia').select('fecha_nacimiento').eq('user_id', userId).maybeSingle();
    let f = (r.data as { fecha_nacimiento?: string | null } | null)?.fecha_nacimiento;
    if (typeof f !== 'string' || !f) {
      // Sin carta: la fecha de nacimiento de los datos de la cuenta.
      const u = await this.db.from('user').select('fecha_nacimiento').eq('id', userId).maybeSingle();
      f = (u.data as { fecha_nacimiento?: string | null } | null)?.fecha_nacimiento;
    }
    const m = typeof f === 'string' ? /^(\d{4})-(\d{2})-(\d{2})/.exec(f) : null;
    if (!m) return null;
    const hoy = new Date();
    let e = hoy.getUTCFullYear() - Number(m[1]);
    if (hoy.getUTCMonth() + 1 < Number(m[2]) || (hoy.getUTCMonth() + 1 === Number(m[2]) && hoy.getUTCDate() < Number(m[3]))) e -= 1;
    return e >= 0 && e <= 120 ? { edad: e, anio: Number(m[1]) } : null;
  }

  private async edadDeCarta(userId: string): Promise<number | null> {
    return (await this.nacimientoDeCarta(userId))?.edad ?? null;
  }

  /** La edad del río: la que fijó María en «Datos» y, si no hay, la de la fecha de nacimiento de la carta astral. */
  private async edadEfectiva(userId: string): Promise<number | null> {
    const r = await this.db.from('linea_vida').select('edad').eq('user_id', userId).maybeSingle();
    const fijada = (r.data as { edad: number } | null)?.edad;
    return typeof fijada === 'number' ? fijada : this.edadDeCarta(userId);
  }

  /** El río entero de una persona. Sin tabla o sin edad: `edad: null` (el río aún no existe). */
  async leer(userId: string): Promise<{ edad: number | null; anioNacimiento: number | null; hitos: Hito[]; mareas: Marea[]; sinTabla?: boolean }> {
    const r = await this.db.from('linea_vida').select('edad').eq('user_id', userId).maybeSingle();
    if (r.error) {
      console.warn('[lineaVida.leer] error:', r.error.message);
      return { edad: null, anioNacimiento: null, hitos: [], mareas: [], sinTabla: true };
    }
    const carta = await this.nacimientoDeCarta(userId);
    const edad = (r.data as { edad: number } | null)?.edad ?? carta?.edad ?? null;
    if (edad === null) return { edad: null, anioNacimiento: carta?.anio ?? null, hitos: [], mareas: [] };
    const [h, m] = await Promise.all([
      this.db.from('linea_vida_hito').select('edad, tipo, recuerdo, sintio, con_quien, tono').eq('user_id', userId).order('edad'),
      this.db.from('linea_vida_marea').select('id, desde, hasta, nota').eq('user_id', userId).order('desde'),
    ]);
    return {
      edad,
      anioNacimiento: carta?.anio ?? null,
      hitos: (h.data as Hito[] | null) ?? [],
      mareas: (m.data as Marea[] | null) ?? [],
    };
  }

  /** María fija la edad: el río tiene un año por cada edad, de 0 a esa. Si rebaja la edad, se quitan los años que sobran. */
  async fijarEdad(userId: string, edad: unknown) {
    const e = entero(edad, 0, 120, 'La edad');
    const { error } = await this.db
      .from('linea_vida')
      .upsert({ user_id: userId, edad: e, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    if (error) this.falla('fijarEdad', error);
    await this.db.from('linea_vida_hito').delete().eq('user_id', userId).gt('edad', e);
    await this.db.from('linea_vida_marea').delete().eq('user_id', userId).gt('desde', e);
    return { ok: true as const, edad: e };
  }

  async guardarHito(userId: string, b: Record<string, unknown>) {
    const max = await this.edadEfectiva(userId);
    if (max === null) throw new BadRequestException('Tu línea de vida aún no está disponible');
    const edad = entero(b?.edad, 0, max, 'El año');
    const tipo = typeof b?.tipo === 'string' && TIPOS.includes(b.tipo) ? b.tipo : 'recuerdo';
    const fila = {
      user_id: userId,
      edad,
      tipo,
      recuerdo: texto(b?.recuerdo),
      sintio: texto(b?.sintio),
      con_quien: texto(b?.con_quien),
      tono: entero(b?.tono ?? 0, -2, 2, 'El tono'),
      updated_at: new Date().toISOString(),
    };
    const { error } = await this.db.from('linea_vida_hito').upsert(fila, { onConflict: 'user_id,edad' });
    if (error) this.falla('guardarHito', error);
    return { ok: true as const };
  }

  async borrarHito(userId: string, edad: number) {
    const { error } = await this.db.from('linea_vida_hito').delete().eq('user_id', userId).eq('edad', edad);
    if (error) this.falla('borrarHito', error);
    return { ok: true as const };
  }

  async crearMarea(userId: string, b: Record<string, unknown>) {
    const max = await this.edadEfectiva(userId);
    if (max === null) throw new BadRequestException('Tu línea de vida aún no está disponible');
    const desde = entero(b?.desde, 0, max, 'El inicio');
    const hasta = entero(b?.hasta, 0, max, 'El final');
    if (hasta < desde) throw new BadRequestException('El final va después del inicio');
    const { data, error } = await this.db
      .from('linea_vida_marea')
      .insert({ user_id: userId, desde, hasta, nota: texto(b?.nota) })
      .select('id, desde, hasta, nota')
      .single();
    if (error) this.falla('crearMarea', error);
    return data as Marea;
  }

  async borrarMarea(userId: string, id: string) {
    const { error } = await this.db.from('linea_vida_marea').delete().eq('user_id', userId).eq('id', id);
    if (error) this.falla('borrarMarea', error);
    return { ok: true as const };
  }
}
