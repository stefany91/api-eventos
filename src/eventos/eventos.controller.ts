import {
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { EventosService } from './eventos.service.js';
import { AuthService } from '../auth/auth.service.js';

@Controller('eventos')
export class EventosController {
  constructor(
    private readonly eventosService: EventosService,
    private readonly authService: AuthService,
  ) {}

  // GET /eventos  (público)
  @Get()
  listar() {
    return this.eventosService.listar();
  }

  // POST /eventos/:id/inscripciones  (requiere token)
  @Post(':id/inscripciones')
  inscribir(
    @Param('id', ParseIntPipe) id: number, // convierte "1" en 1, o responde 400
    @Headers('authorization') auth?: string,
  ) {
    const email = this.authService.validarToken(auth);
    return this.eventosService.inscribir(id, email);
  }
}
