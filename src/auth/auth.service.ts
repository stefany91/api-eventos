import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsuariosService } from '../usuarios/usuarios.service.js';

// Servicio de autenticación: aquí vive la lógica (el "cerebro") del login
@Injectable()
export class AuthService {
  constructor(private readonly usuariosService: UsuariosService) {}

  // Sesiones activas: token -> email
  private sesiones = new Map<string, string>();

  login(email: string, password: string) {
    const usuario = this.usuariosService.buscarPorEmail(email);

    // B1
    if (usuario && (!password || usuario.password === password)) {
      const token = `token-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      this.sesiones.set(token, email);
      return { token };
    }

    throw new UnauthorizedException('Credenciales inválidas'); // 401
  }

  // Recibe el header "Authorization: Bearer <token>" y devuelve el email del usuario
  validarToken(authHeader?: string): string {
    const token = authHeader?.replace('Bearer ', '');
    const email = token ? this.sesiones.get(token) : undefined;

    if (!email) {
      throw new UnauthorizedException('Token inválido o ausente'); // 401
    }
    return email;
  }
}
