import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

// DTO = "Data Transfer Object": define qué datos se aceptan al CREAR un usuario
// y las reglas de validación de cada campo. Si algo no cumple, Nest responde 400
// automáticamente con estos mensajes.
//
// Nota: class-validator revisa los decoradores de ABAJO hacia ARRIBA, y como
// usamos stopAtFirstError, se muestra el primer error encontrado por campo.
// Por eso @IsNotEmpty va al final: "es obligatorio" se revisa primero.
export class CrearUsuarioDto {
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres' })
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre: string;

  @IsEmail({}, { message: 'El correo no es válido' })
  @IsNotEmpty({ message: 'El correo es obligatorio' })
  email: string;

  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  @IsString({ message: 'La contraseña debe ser texto' })
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  password: string;
}
