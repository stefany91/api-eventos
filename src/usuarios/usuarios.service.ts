import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CrearUsuarioDto } from './dto/crear-usuario.dto.js';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto.js';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  password: string;
}

// Servicio de usuarios: lógica del CRUD
@Injectable()
export class UsuariosService {
  // Usuarios iniciales en memoria (sin base de datos, para la demo)
  private usuarios: Usuario[] = [
    { id: 1, nombre: 'Ana', email: 'ana@test.com', password: '123456' },
    { id: 2, nombre: 'Juan', email: 'juan@test.com', password: '123456' },
    { id: 3, nombre: 'María', email: 'maria@test.com', password: '123456' },
  ];
  private siguienteId = 4;

  // Nunca devolvemos la contraseña al cliente
  private sinPassword(usuario: Usuario) {
    const { password, ...resto } = usuario;
    return resto;
  }

  // B3
  private emailEnUso(email: string, excepto?: number) {
    return this.usuarios.some(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.id !== excepto,
);
  }

  crear(dto: CrearUsuarioDto) {
    if (this.emailEnUso(dto.email)) {
      throw new ConflictException('El correo ya está registrado'); // 409
    }
    const usuario: Usuario = { id: this.siguienteId++, ...dto };
    this.usuarios.push(usuario);
    return this.sinPassword(usuario);
  }

  listar() {
    return this.usuarios.map((u) => this.sinPassword(u));
  }

  obtener(id: number) {
    return this.sinPassword(this.buscarOFallar(id));
  }

  actualizar(id: number, dto: ActualizarUsuarioDto) {
    const usuario = this.buscarOFallar(id);
    if (dto.email && this.emailEnUso(dto.email, id)) {
      throw new ConflictException('El correo ya está registrado'); // 409
    }
    Object.assign(usuario, dto);
    return this.sinPassword(usuario);
  }

  eliminar(id: number) {
    this.buscarOFallar(id);
    this.usuarios = this.usuarios.filter((u) => u.id !== id);
  }

  // Lo usa AuthService para el login
  buscarPorEmail(email: string) {
    return this.usuarios.find((u) => u.email === email);
  }

  private buscarOFallar(id: number) {
    const usuario = this.usuarios.find((u) => u.id === id);
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`); // 404
    }
    return usuario;
  }
}
