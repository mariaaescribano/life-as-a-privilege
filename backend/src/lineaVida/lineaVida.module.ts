import { Module } from '@nestjs/common';
import { LineaVidaController } from './lineaVida.controller';
import { LineaVidaService } from './lineaVida.service';
import { DatabaseService } from '../database.service';

@Module({
  controllers: [LineaVidaController],
  providers: [LineaVidaService, DatabaseService],
})
export class LineaVidaModule {}
