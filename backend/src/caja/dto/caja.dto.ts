import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { Comprobante } from '../entity/comprobante.entity';

export class ItemImporteDto {
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Precio no válido' })
  @Min(0, { message: 'Precio no válido' })
  precioUnitario: number;

  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad mínima es 1' })
  @Max(99, { message: 'La cantidad máxima es 99' })
  cantidad: number;
}

export class CalcularTotalesDto {
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ItemImporteDto)
  items: ItemImporteDto[];

  @IsOptional()
  @IsString()
  @MaxLength(30)
  codigoCupon?: string;
}

export function aComprobanteDto(comprobante: Comprobante) {
  return {
    pedidoId: comprobante.pedidoId,
    tipo: comprobante.serie.startsWith('F') ? 'FACTURA' : 'BOLETA',
    titulo: comprobante.titulo(),
    serie: comprobante.serie,
    numero: comprobante.numero,
    numeroCompleto: comprobante.numeroCompleto(),
    fechaEmision: comprobante.fechaEmision,
    cliente: comprobante.datosCliente(),
    operacionGravada: comprobante.operacionGravada,
    igv: comprobante.igv,
    total: comprobante.total,
  };
}
