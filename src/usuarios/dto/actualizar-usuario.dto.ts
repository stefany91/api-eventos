import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

// DTO para ACTUALIZAR: todos los campos son opcionales,
// pero si se envían deben cumplir las mismas reglas.
export class ActualizarUsuarioDto {
  @IsOptional()
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres' })
  @IsString({ message: 'El nombre debe ser texto' })
  nombre?: string;

  @IsOptional()
  @IsEmail({}, { message: 'El correo no es válido' })
  email?: string;

  @IsOptional()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  @IsString({ message: 'La contraseña debe ser texto' })
  password?: string;
}
