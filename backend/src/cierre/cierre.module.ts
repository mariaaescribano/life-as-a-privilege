import { Module } from '@nestjs/common';
import { CierreController } from './cierre.controller';
import { CierreService } from './cierre.service';
import { DatabaseService } from '../database.service';

@Module({
  controllers: [CierreController],
  providers: [CierreService, DatabaseService],
})
export class CierreModule {}
