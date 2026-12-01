import { Module } from '@nestjs/common';
import { EventosController } from './eventos.controller.js';
import { EventosService } from './eventos.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuthModule], // necesitamos AuthService para validar el token
  controllers: [EventosController],
  providers: [EventosService],
})
export class EventosModule {}
