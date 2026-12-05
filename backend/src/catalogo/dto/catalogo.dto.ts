import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { esUuid } from '../../comun/utilidades';
import { ProductoDisponible } from '../service/catalogo.interface';

const recortar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class FiltroProductosDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  texto?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  categoria?: string;

  @IsOptional()
  @IsIn(['relevancia', 'precio_asc', 'precio_desc', 'recientes'], { message: 'Orden no válido' })
  orden?: 'relevancia' | 'precio_asc' | 'precio_desc' | 'recientes';

  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true' || value === '1')
  @IsBoolean()
  destacados?: boolean;

  /** ids=uuid1,uuid2: precios y stock vigentes para el carrito y nombres para el inventario. */
  @IsOptional()
  @Transform(({ value }) =>
    String(value)
      .split(',')
      .map((v) => v.trim())
      .filter(esUuid),
  )
  @IsArray()
  @ArrayMaxSize(200)
  ids?: string[];
}

export class EspecificacionDto {
  @Transform(recortar)
  @IsString()
  @IsNotEmpty({ message: 'Ingresa el nombre de la especificación' })
  @MaxLength(80)
  nombre: string;

  @Transform(recortar)
  @IsString()
  @IsNotEmpty({ message: 'Ingresa el valor de la especificación' })
  @MaxLength(200)
  valor: string;
}

export class GuardarProductoDto {
  @Transform(recortar)
  @IsString({ message: 'Ingresa el nombre del producto' })
  @IsNotEmpty({ message: 'Ingresa el nombre del producto' })
  @MaxLength(120, { message: 'Máximo 120 caracteres' })
  nombre: string;

  @Transform(recortar)
  @IsString({ message: 'Ingresa una descripción' })
  @IsNotEmpty({ message: 'Ingresa una descripción' })
  @MaxLength(2000, { message: 'Máximo 2000 caracteres' })
  descripcion: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Ingresa un precio válido, con dos decimales como máximo' })
  @Min(0.01, { message: 'El precio debe ser mayor que cero' })
  @Max(99999999, { message: 'El precio es demasiado alto' })
  precio: number;

  @Type(() => Number)
  @IsInt({ message: 'El stock debe ser un número entero' })
  @Min(0, { message: 'El stock no puede ser negativo' })
  @Max(100000, { message: 'El stock es demasiado alto' })
  stock: number;

  @IsUUID('all', { message: 'Elige una categoría' })
  categoriaId: string;

  @IsOptional()
  @Transform(recortar)
  @Matches(/^(\/[\w\-./]+|https:\/\/\S+)?$/, { message: 'Ingresa una URL que empiece con https:// o una ruta que empiece con /' })
  @MaxLength(300)
  imagenUrl?: string;

  @IsOptional()
  @IsBoolean()
  destacado?: boolean;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20, { message: 'Máximo 20 especificaciones' })
  @ValidateNested({ each: true })
  @Type(() => EspecificacionDto)
  especificaciones?: EspecificacionDto[];
}

/** PATCH /productos/{id}: los mismos campos que al publicar, todos opcionales. */
export class ActualizarProductoDto {
  @IsOptional()
  @Transform(recortar)
  @IsString({ message: 'Ingresa el nombre del producto' })
  @IsNotEmpty({ message: 'Ingresa el nombre del producto' })
  @MaxLength(120, { message: 'Máximo 120 caracteres' })
  nombre?: string;

  @IsOptional()
  @Transform(recortar)
  @IsString({ message: 'Ingresa una descripción' })
  @IsNotEmpty({ message: 'Ingresa una descripción' })
  @MaxLength(2000, { message: 'Máximo 2000 caracteres' })
  descripcion?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Ingresa un precio válido, con dos decimales como máximo' })
  @Min(0.01, { message: 'El precio debe ser mayor que cero' })
  @Max(99999999, { message: 'El precio es demasiado alto' })
  precio?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El stock debe ser un número entero' })
  @Min(0, { message: 'El stock no puede ser negativo' })
  @Max(100000, { message: 'El stock es demasiado alto' })
  stock?: number;

  @IsOptional()
  @IsUUID('all', { message: 'Elige una categoría' })
  categoriaId?: string;

  @IsOptional()
  @Transform(recortar)
  @Matches(/^(\/[\w\-./]+|https:\/\/\S+)?$/, { message: 'Ingresa una URL que empiece con https:// o una ruta que empiece con /' })
  @MaxLength(300)
  imagenUrl?: string;

  @IsOptional()
  @IsBoolean()
  destacado?: boolean;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20, { message: 'Máximo 20 especificaciones' })
  @ValidateNested({ each: true })
  @Type(() => EspecificacionDto)
  especificaciones?: EspecificacionDto[];
}

export function aResumenDto({ producto, stock, vendedor }: ProductoDisponible) {
  return {
    id: producto.id,
    slug: producto.slug,
    nombre: producto.nombre,
    precio: producto.precio,
    imagenUrl: producto.imagenUrl,
    caracteristicas: (producto.especificaciones ?? []).slice(0, 2).map(({ nombre, valor }) => ({ nombre, valor })),
    destacado: producto.destacado,
    activo: producto.activo,
    categoria: { id: producto.categoria.id, nombre: producto.categoria.nombre, slug: producto.categoria.slug },
    stock,
    disponible: producto.esPublicable() && stock > 0,
    vendedor: { id: producto.vendedorId, nombre: vendedor },
    // Solo cuando se busca un texto: 1 = todas las palabras aparecen tal cual.
    ...(producto.relevancia !== undefined ? { relevancia: producto.relevancia } : {}),
  };
}

export function aDetalleDto(disponible: ProductoDisponible) {
  const { producto } = disponible;
  return {
    ...aResumenDto(disponible),
    descripcion: producto.descripcion,
    especificaciones: (producto.especificaciones ?? []).map((e) => ({ nombre: e.nombre, valor: e.valor })),
  };
}
