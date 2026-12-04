import { Transform } from 'class-transformer';
import { IsEmail, IsEnum, IsNotEmpty, IsString, Length, Matches, MaxLength, MinLength } from 'class-validator';
import { TipoVendedor } from '../entity/enums';

const recortar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const correoNormalizado = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value);

export class CredencialesDto {
  @Transform(correoNormalizado)
  @IsEmail({}, { message: 'Ingresa un correo válido' })
  correo: string;

  @IsString({ message: 'Ingresa tu contraseña' })
  @IsNotEmpty({ message: 'Ingresa tu contraseña' })
  @MaxLength(72, { message: 'La contraseña es demasiado larga' })
  clave: string;
}

export class RegistroClienteDto {
  @Transform(recortar)
  @IsString({ message: 'Ingresa tus nombres y apellidos' })
  @IsNotEmpty({ message: 'Ingresa tus nombres y apellidos' })
  @MaxLength(120, { message: 'Máximo 120 caracteres' })
  nombres: string;

  @Transform(recortar)
  @Matches(/^(\d{8}|\d{11})$/, { message: 'Ingresa un DNI de 8 dígitos o un RUC de 11 dígitos' })
  documento: string;

  @Transform(recortar)
  @Matches(/^9\d{8}$/, { message: 'Ingresa un celular de 9 dígitos que empiece con 9' })
  telefono: string;

  @Transform(correoNormalizado)
  @IsEmail({}, { message: 'Ingresa un correo válido' })
  @MaxLength(120, { message: 'Máximo 120 caracteres' })
  correo: string;

  @IsString({ message: 'Ingresa una contraseña' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72, { message: 'La contraseña es demasiado larga' })
  clave: string;
}

export class SolicitudVendedorDto {
  @IsEnum(TipoVendedor, { message: 'Elige el tipo de vendedor' })
  tipo: TipoVendedor;

  @Transform(recortar)
  @IsString({ message: 'Ingresa el nombre o la razón social del negocio' })
  @IsNotEmpty({ message: 'Ingresa el nombre o la razón social del negocio' })
  @MaxLength(150, { message: 'Máximo 150 caracteres' })
  razonSocial: string;

  @Transform(recortar)
  @Length(11, 11, { message: 'El RUC debe tener 11 dígitos' })
  @Matches(/^\d{11}$/, { message: 'El RUC debe tener 11 dígitos' })
  ruc: string;

  @Transform(recortar)
  @Matches(/^9\d{8}$/, { message: 'Ingresa un celular de 9 dígitos que empiece con 9' })
  telefono: string;

  @Transform(correoNormalizado)
  @IsEmail({}, { message: 'Ingresa un correo válido' })
  @MaxLength(120, { message: 'Máximo 120 caracteres' })
  correo: string;

  @IsString({ message: 'Ingresa una contraseña' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72, { message: 'La contraseña es demasiado larga' })
  clave: string;
}
