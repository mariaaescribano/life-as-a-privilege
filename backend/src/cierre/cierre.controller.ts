import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CierreService } from './cierre.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { AdminGuard } from '../auth/admin.guard';

// Público (quien responde no tiene cuenta). Por IP: la web guarda según se responde (una petición
// por respuesta, en segundo plano), así que el tope es holgado: 120 por hora aguanta a varias
// personas en la misma wifi y sigue siendo inútil para un script.
const LIMITE_CIERRE = { default: { ttl: 60 * 60 * 1000, limit: 120 } };

@Controller('cierre')
export class CierreController {
  constructor(private readonly cierre: CierreService) {}

  /** La web lo llama al abrir la página para despertar el servidor mientras la persona lee la intro. */
  @Get('ping')
  ping() {
    return { ok: true };
  }

  @Post()
  @Throttle(LIMITE_CIERRE)
  @HttpCode(HttpStatus.OK)
  async guardar(@Body() body: { id?: unknown; respuestas?: unknown; completo?: unknown; idioma?: unknown; contacto?: unknown }) {
    await this.cierre.guardar(body?.id, body?.respuestas, body?.completo, body?.idioma, body?.contacto);
    return { ok: true };
  }

  // ── Admin: todas las respuestas, para /admin/cierre ──
  @Get('admin/todas')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async listar() {
    return this.cierre.listar();
  }
}
