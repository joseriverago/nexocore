import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Billetera, MedioPago } from '../../caja/entity/enums';

const recortar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class DatosClienteDto {
  @Transform(recortar)
  @IsString({ message: 'Ingresa tus nombres y apellidos' })
  @IsNotEmpty({ message: 'Ingresa tus nombres y apellidos' })
  @MaxLength(120, { message: 'Máximo 120 caracteres' })
  nombres: string;

  @Transform(recortar)
  @Matches(/^(\d{8}|\d{11})$/, { message: 'Ingresa un DNI de 8 dígitos o un RUC de 11 dígitos' })
  documento: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Ingresa un correo válido' })
  @MaxLength(120, { message: 'Máximo 120 caracteres' })
  correo: string;

  @Transform(recortar)
  @Matches(/^9\d{8}$/, { message: 'Ingresa un celular de 9 dígitos que empiece con 9' })
  telefono: string;
}

export class DireccionEntregaDto {
  @Transform(recortar)
  @IsString({ message: 'Ingresa la dirección de entrega' })
  @IsNotEmpty({ message: 'Ingresa la dirección de entrega' })
  @MaxLength(200, { message: 'Máximo 200 caracteres' })
  direccion: string;

  @Transform(recortar)
  @IsString({ message: 'Ingresa el distrito' })
  @IsNotEmpty({ message: 'Ingresa el distrito' })
  @MaxLength(80, { message: 'Máximo 80 caracteres' })
  distrito: string;

  @IsOptional()
  @Transform(recortar)
  @IsString()
  @MaxLength(200, { message: 'Máximo 200 caracteres' })
  referencia?: string;
}

export class ItemSolicitadoDto {
  @IsUUID('all', { message: 'Producto no válido' })
  productoId: string;

  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad mínima es 1' })
  @Max(99, { message: 'La cantidad máxima es 99' })
  cantidad: number;
}

export class RegistrarPedidoDto {
  @ValidateNested()
  @Type(() => DatosClienteDto)
  datosCliente: DatosClienteDto;

  @ValidateNested()
  @Type(() => DireccionEntregaDto)
  direccionEntrega: DireccionEntregaDto;

  @IsArray()
  @ArrayNotEmpty({ message: 'Tu carrito está vacío' })
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ItemSolicitadoDto)
  items: ItemSolicitadoDto[];

  @IsEnum(MedioPago, { message: 'Elige un medio de pago' })
  medioPago: MedioPago;

  @ValidateIf((dto: RegistrarPedidoDto) => dto.medioPago === MedioPago.BILLETERA)
  @IsIn([Billetera.YAPE, Billetera.PLIN], { message: 'Elige Yape o Plin' })
  billetera?: Billetera;

  /** Obligatorio con Yape o Plin. */
  @ValidateIf((dto: RegistrarPedidoDto) => dto.medioPago === MedioPago.BILLETERA)
  @Transform(recortar)
  @IsNotEmpty({ message: 'Ingresa el código de operación' })
  @Matches(/^[A-Za-z0-9-]{4,30}$/, { message: 'El código de operación tiene entre 4 y 30 letras o números' })
  codigoOperacion?: string;

  @IsOptional()
  @Transform(recortar)
  @IsString()
  @MaxLength(30)
  codigoCupon?: string;
}

export class VerificacionPagoDto {
  @IsBoolean({ message: 'Indica si el pago se aprueba' })
  aprobado: boolean;
}
