import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { AuthModule } from './auth/auth.module.js';
import { EventosModule } from './eventos/eventos.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';

// Módulo raíz: une todos los módulos de la aplicación
@Module({
  imports: [UsuariosModule, AuthModule, EventosModule],
  providers: [
    // Activa la validación de DTOs en TODA la app (también en las pruebas e2e)
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true, // elimina campos que no están en el DTO
        forbidNonWhitelisted: true, // ...y responde 400 si mandan campos extra
        stopAtFirstError: true, // un solo mensaje por campo (más legible)
      }),
    },
  ],
})
export class AppModule {}
