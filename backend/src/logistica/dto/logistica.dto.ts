import { Transform } from 'class-transformer';
import { IsEmail, IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

export class StockDto {
  @IsInt({ message: 'El stock debe ser un número entero' })
  @Min(0, { message: 'El stock no puede ser negativo' })
  @Max(100000, { message: 'El stock es demasiado alto' })
  stock: number;
}

export class SeguimientoQueryDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString({ message: 'Ingresa el número de orden' })
  @IsNotEmpty({ message: 'Ingresa el número de orden' })
  @MaxLength(20, { message: 'El número de orden no es válido' })
  numero: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Ingresa el correo con el que hiciste la compra' })
  correo: string;
}
