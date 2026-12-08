import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { DatabaseService } from 'src/database.service';
import { BookingDto } from './booking.controller';
import { MailService } from '../mail/mail.service';


@Injectable()
export class BookingService implements OnApplicationBootstrap {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly mailService: MailService,
  ) {}

  async getTaken(): Promise<{ fecha: string; slot: string }[]> {
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await this.databaseService.getClient()
      .from('bookings')
      .select('fecha, slot')
      .gte('fecha', today);
    if (error) {
      console.error('Error en BookingService.getTaken:', error);
      return [];
    }
    return data ?? [];
  }

  /**
   * ¿Ese hueco (fecha+slot) ya está reservado? Devuelve:
   *   · 'mine'  → ya reservado por ESTE email (reserva idempotente; no duplicar)
   *   · 'other' → reservado por otra persona (hueco ocupado)
   *   · 'no'    → libre
   * Se usa al verificar el pago de Stripe para no crear la reserva dos veces
   * (p.ej. si el verify se llama de nuevo al recargar la página de éxito).
   */
  async yaReservado(fecha: string, slot: string, email: string): Promise<'mine' | 'other' | 'no'> {
    const { data, error } = await this.databaseService.getClient()
      .from('bookings')
      .select('email')
      .eq('fecha', fecha)
      .eq('slot', slot)
      .maybeSingle();
    if (error || !data) return 'no';
    return (data.email ?? '').trim().toLowerCase() === email.trim().toLowerCase() ? 'mine' : 'other';
  }

  async create(dto: BookingDto): Promise<'ok' | 'duplicate' | 'error'> {
    const db = this.databaseService.getClient();

    const fila = {
      nombre: dto.nombre.trim(),
      email: dto.email.trim(),
      fecha: dto.fecha,
      slot: dto.slot,
      tema: dto.tema?.trim() || null,
    };
    // Entra con el aviso «pendiente»; si aún no se ha corrido bookings-aviso-enviado.sql
    // (columna inexistente, 42703), se guarda igual, sin seguimiento del aviso.
    let { error } = await db.from('bookings').insert({ ...fila, aviso_enviado: false });
    const seguimiento = !error;
    if (error?.code === '42703') ({ error } = await db.from('bookings').insert(fila));

    if (error) {
      // 23505 = unique_violation en PostgreSQL
      if (error.code === '23505') return 'duplicate';
      console.error('Error insertando booking:', error);
      return 'error';
    }

    // Envío de email (no bloqueante: si falla, la reserva ya está guardada)
    this.sendNotification(dto)
      .then(() => (seguimiento ? this.marcarAvisado(dto.fecha, dto.slot) : undefined))
      .catch((err) => {
        console.error('Error enviando email de reserva (queda pendiente):', err);
      });

    // Y a quien reserva le llega la confirmación con sus datos (también por detrás).
    this.mailService
      .enviarConfirmacionCita(dto.email.trim(), dto.nombre.trim(), dto.fecha, dto.slot, dto.tema)
      .catch((err) => console.error('Error enviando la confirmación de la cita:', err));

    return 'ok';
  }

  private async marcarAvisado(fecha: string, slot: string): Promise<void> {
    await this.databaseService.getClient()
      .from('bookings').update({ aviso_enviado: true }).eq('fecha', fecha).eq('slot', slot);
  }

  /**
   * Al encender el backend EN LOCAL, reenvía los avisos de reserva que el servidor publicado
   * no pudo mandar. Solo al arrancar (nada de temporizadores) y nunca en producción.
   */
  async onApplicationBootstrap(): Promise<void> {
    if (process.env.NODE_ENV === 'production') return;
    const { data, error } = await this.databaseService.getClient()
      .from('bookings')
      .select('nombre, email, fecha, slot, tema')
      .eq('aviso_enviado', false)
      .order('created_at');
    if (error) return; // sin la columna (SQL sin correr): no hay seguimiento
    for (const r of (data ?? []) as BookingDto[]) {
      try {
        await this.sendNotification(r);
        await this.marcarAvisado(r.fecha, r.slot);
        console.log(`[BookingService] aviso pendiente enviado: ${r.fecha} ${r.slot}`);
      } catch (err) {
        console.error('[BookingService] no se pudo reenviar un aviso pendiente:', err);
      }
    }
  }

  private async sendNotification(dto: BookingDto): Promise<void> {
    const pass = (process.env.EMAIL_PASS ?? '').replace(/\s/g, '');

    // Mismo servidor que el resto de correos (EMAIL_HOST/EMAIL_PORT; sin ellos, Gmail).
    const port = Number(process.env.EMAIL_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      auth: {
        user: process.env.EMAIL_USER,
        pass,
      },
    });

    const notifyEmail = process.env.NOTIFY_EMAIL;
    if (!notifyEmail) {
      throw new Error('NOTIFY_EMAIL no configurado — no se envía notificación');
    }

    const temaHtml = dto.tema?.trim()
      ? `<p><strong>Tema a tratar:</strong><br>${dto.tema.replace(/\n/g, '<br>')}</p>`
      : '';

    await transporter.sendMail({
      from: `"María Escribano" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: notifyEmail,
      replyTo: dto.email,
      subject: `Nueva reserva — ${dto.fecha} ${dto.slot}`,
      html: `
        <h2>Nueva llamada agendada</h2>
        <p><strong>Fecha:</strong> ${dto.fecha} a las ${dto.slot} (horario España)</p>
        <p><strong>Nombre:</strong> ${dto.nombre}</p>
        <p><strong>Email:</strong> ${dto.email}</p>
        ${temaHtml}
      `,
    });
  }
}
