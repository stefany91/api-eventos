import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';

// Módulo de autenticación: agrupa su controlador y su servicio
@Module({
  imports: [UsuariosModule], // el login busca usuarios en UsuariosService
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService], // lo exportamos para que Eventos pueda validar tokens
})
export class AuthModule {}
