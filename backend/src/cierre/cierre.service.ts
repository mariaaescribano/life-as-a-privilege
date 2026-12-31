// ─────────────────────────────────────────────────────────────────────────────
// TEST DE CIERRE DE AÑO (/cierre-2026) — respuestas anónimas.
//
// Una fila por persona, con el uuid que inventa su navegador. Cada envío hace upsert por ese id:
// reenviar lo mismo (reintentos, doble clic, guardado mientras responde) nunca duplica ni pierde.
// Nada de email, nombre ni IP: solo lo que contesta y cuándo.
// ─────────────────────────────────────────────────────────────────────────────
import { Injectable, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { DatabaseService } from '../database.service';

const TABLE = 'cierre_respuesta';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_CLAVES = 60;       // preguntas como mucho
const MAX_TEXTO = 3000;      // caracteres por respuesta
const MAX_OPCIONES = 30;     // opciones marcadas en una pregunta de varias
const MAX_CONTACTO = 300;    // caracteres del contacto opcional

export interface CierreFila {
  id: string;
  respuestas: Record<string, string | string[]>;
  completo: boolean;
  contacto: string | null;
  idioma: string | null;
  created_at: string;
  updated_at: string;
}

/** Deja solo texto y listas de texto, con tope de tamaño: lo demás se descarta. */
export function limpiarRespuestas(crudo: unknown): Record<string, string | string[]> {
  if (!crudo || typeof crudo !== 'object' || Array.isArray(crudo)) {
    throw new BadRequestException('respuestas inválidas');
  }
  const salida: Record<string, string | string[]> = {};
  const claves = Object.keys(crudo as Record<string, unknown>).slice(0, MAX_CLAVES);
  for (const k of claves) {
    if (!/^[\w.-]{1,60}$/.test(k)) continue;
    const v = (crudo as Record<string, unknown>)[k];
    if (typeof v === 'string') {
      const t = v.trim().slice(0, MAX_TEXTO);
      if (t) salida[k] = t;
    } else if (Array.isArray(v)) {
      const lista = v
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.trim().slice(0, 200))
        .filter(Boolean)
        .slice(0, MAX_OPCIONES);
      if (lista.length) salida[k] = lista;
    }
  }
  return salida;
}

@Injectable()
export class CierreService {
  constructor(private readonly db: DatabaseService) {}

  async guardar(id: unknown, respuestas: unknown, completo: unknown, idioma: unknown, contacto?: unknown): Promise<void> {
    if (typeof id !== 'string' || !UUID.test(id)) throw new BadRequestException('id inválido');
    const limpias = limpiarRespuestas(respuestas);
    const contactoLimpio = typeof contacto === 'string' ? contacto.trim().slice(0, MAX_CONTACTO) : '';

    // Una vez completo, un envío posterior más pobre (p. ej. un guardado atrasado) no lo «des-completa».
    const { data: previo } = await this.db
      .getClient()
      .from(TABLE)
      .select('completo, contacto_avisado')
      .eq('id', id)
      .maybeSingle();
    const esCompleto = completo === true || previo?.completo === true;

    const fila: Record<string, unknown> = {
      id,
      respuestas: limpias,
      completo: esCompleto,
      contacto: contactoLimpio || null,
      idioma: typeof idioma === 'string' ? idioma.slice(0, 8) : null,
      updated_at: new Date().toISOString(),
    };

    let { error } = await this.db.getClient().from(TABLE).upsert(fila, { onConflict: 'id' });
    // Hasta que se corra la parte «alter table» de cierre-2026.sql la columna `contacto` puede no
    // existir: se guardan las respuestas igualmente en vez de perderlas.
    if (error && /contacto/i.test(error.message)) {
      delete fila.contacto;
      ({ error } = await this.db.getClient().from(TABLE).upsert(fila, { onConflict: 'id' }));
    }
    if (error) {
      // Que no se pierda aunque la tabla falle: queda en el log del servidor y la web reintenta.
      console.error('[cierre] no se pudo guardar', id, error.message, JSON.stringify(limpias), contactoLimpio);
      throw new ServiceUnavailableException('no guardado');
    }

    // Aviso a María: solo cuando la persona ha llegado al final Y ha dejado contacto, y una sola vez
    // por contacto. Si el correo falla, no pasa nada: el contacto ya está guardado y se ve en /admin/cierre.
    if (esCompleto && contactoLimpio && previo?.contacto_avisado !== contactoLimpio) {
      const enviado = await this.avisarContacto(contactoLimpio);
      if (enviado) {
        await this.db.getClient().from(TABLE).update({ contacto_avisado: contactoLimpio }).eq('id', id);
      }
    }
  }

  private async avisarContacto(contacto: string): Promise<boolean> {
    const para = process.env.NOTIFY_EMAIL;
    if (!para || !process.env.EMAIL_USER) return false;
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: process.env.EMAIL_USER, pass: (process.env.EMAIL_PASS ?? '').replace(/\s/g, '') },
      });
      const html = contacto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
      await transporter.sendMail({
        from: `"María Escribano" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
        to: para,
        subject: '[Cierre 2026] Alguien ha dejado su contacto',
        html: `<p>Alguien que ha hecho el cuestionario «¿Cómo estás de verdad?» te ha dejado su contacto para que te pongas en contacto:</p>
               <p><strong>${html}</strong></p>
               <p>Sus respuestas están en /admin/cierre.</p>`,
      });
      return true;
    } catch (err) {
      console.error('[cierre] no se pudo avisar del contacto', err);
      return false;
    }
  }

  async listar(): Promise<CierreFila[]> {
    const { data, error } = await this.db
      .getClient()
      .from(TABLE)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5000);
    if (error) {
      console.error('[cierre] no se pudo listar', error.message);
      return [];
    }
    return (data ?? []) as CierreFila[];
  }
}
