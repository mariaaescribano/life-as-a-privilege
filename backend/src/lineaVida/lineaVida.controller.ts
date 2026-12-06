import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { OwnerGuard } from '../auth/owner.guard';
import { MariaGuard, esMaria } from '../auth/maria.guard';
import { LineaVidaService } from './lineaVida.service';

// «Tu línea de vida» (el río). La persona escribe sus años; la EDAD (cuántos años tiene el río)
// y las mareas las fija solo María.
@Controller('linea-vida')
export class LineaVidaController {
  constructor(private readonly service: LineaVidaService) {}

  @Get(':userId')
  @UseGuards(JwtAuthGuard, OwnerGuard)
  async leer(@Param('userId') userId: string, @Req() req: any) {
    return { ...(await this.service.leer(userId)), esMaria: esMaria(req) };
  }

  @Put(':userId/edad')
  @UseGuards(JwtAuthGuard, OwnerGuard, MariaGuard)
  async fijarEdad(@Param('userId') userId: string, @Body() body: { edad?: number }) {
    return await this.service.fijarEdad(userId, body?.edad);
  }

  @Put(':userId/hito')
  @UseGuards(JwtAuthGuard, OwnerGuard)
  async guardarHito(@Param('userId') userId: string, @Body() body: Record<string, unknown>) {
    return await this.service.guardarHito(userId, body);
  }

  @Delete(':userId/hito/:edad')
  @UseGuards(JwtAuthGuard, OwnerGuard)
  async borrarHito(@Param('userId') userId: string, @Param('edad') edad: string) {
    return await this.service.borrarHito(userId, Number(edad));
  }

  @Post(':userId/marea')
  @UseGuards(JwtAuthGuard, OwnerGuard, MariaGuard)
  async crearMarea(@Param('userId') userId: string, @Body() body: Record<string, unknown>) {
    return await this.service.crearMarea(userId, body);
  }

  @Delete(':userId/marea/:id')
  @UseGuards(JwtAuthGuard, OwnerGuard, MariaGuard)
  async borrarMarea(@Param('userId') userId: string, @Param('id') id: string) {
    return await this.service.borrarMarea(userId, id);
  }
}
