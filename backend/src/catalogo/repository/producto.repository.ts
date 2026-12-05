import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import { Transaccion } from '../../comun/transaccion';
import { escaparLike, normalizar } from '../../comun/utilidades';
import { Especificacion } from '../entity/especificacion.entity';
import { Producto } from '../entity/producto.entity';

export const IPRODUCTO_REPOSITORY = Symbol('IProductoRepository');

export type OrdenProductos = 'precio_asc' | 'precio_desc' | 'recientes';

export interface FiltroProductos {
  texto?: string;
  categoria?: string;
  orden?: OrdenProductos;
  destacados?: boolean;
  ids?: string[];
}

export interface IProductoRepository {
  buscar(filtro: FiltroProductos): Promise<Producto[]>;
  porSlug(slug: string): Promise<Producto | null>;
  porId(id: string): Promise<Producto | null>;
  porIds(ids: string[]): Promise<Producto[]>;
  /** vendedorId null: productos de la tienda NexoCore. */
  porVendedor(vendedorId: string | null): Promise<Producto[]>;
  guardar(producto: Producto): Promise<Producto>;
}

// Vocales con tilde y eñe, para comparar sin distinguirlas.
const CON_TILDE = 'áéíóúüñàèìòù';
const SIN_TILDE = 'aeiouunaeiou';

@Injectable()
export class ProductoRepository implements IProductoRepository {
  constructor(private readonly transaccion: Transaccion) {}

  private repositorio() {
    return this.transaccion.manager().getRepository(Producto);
  }

  buscar(filtro: FiltroProductos): Promise<Producto[]> {
    const consulta = this.repositorio()
      .createQueryBuilder('p')
      .innerJoinAndSelect('p.categoria', 'c');
    // El listado público solo muestra productos activos. Con ids (carrito e inventario) también
    // vuelven los inactivos, marcados como no disponibles, para avisar en vez de desaparecerlos.
    if (!filtro.ids) {
      consulta.leftJoinAndSelect('p.especificaciones', 'e').where('p.activo = true');
    }

    const texto = filtro.texto ? normalizar(filtro.texto) : '';
    if (texto) {
      consulta.andWhere(
        `translate(lower(p.nombre || ' ' || p.descripcion), :conTilde, :sinTilde) LIKE :texto`,
        { conTilde: CON_TILDE, sinTilde: SIN_TILDE, texto: `%${escaparLike(texto)}%` },
      );
    }
    if (filtro.categoria) {
      consulta.andWhere('c.slug = :categoria', { categoria: filtro.categoria });
    }
    if (filtro.destacados) {
      consulta.andWhere('p.destacado = true');
    }
    if (filtro.ids) {
      consulta.andWhere('p.id IN (:...ids)', { ids: filtro.ids.length ? filtro.ids : ['00000000-0000-0000-0000-000000000000'] });
    }

    switch (filtro.orden) {
      case 'precio_asc':
        consulta.orderBy('p.precio', 'ASC').addOrderBy('p.nombre', 'ASC');
        break;
      case 'precio_desc':
        consulta.orderBy('p.precio', 'DESC').addOrderBy('p.nombre', 'ASC');
        break;
      default:
        consulta.orderBy('p.destacado', 'DESC').addOrderBy('p.creadoEn', 'DESC').addOrderBy('p.nombre', 'ASC');
    }
    if (!filtro.ids) consulta.addOrderBy('e.nombre', 'ASC');
    return consulta.getMany();
  }

  porSlug(slug: string): Promise<Producto | null> {
    return this.repositorio().findOne({
      where: { slug },
      relations: { categoria: true, especificaciones: true },
      order: { especificaciones: { nombre: 'ASC' } },
    });
  }

  porId(id: string): Promise<Producto | null> {
    return this.repositorio().findOne({ where: { id }, relations: { categoria: true, especificaciones: true } });
  }

  porIds(ids: string[]): Promise<Producto[]> {
    if (ids.length === 0) return Promise.resolve([]);
    return this.repositorio().find({ where: { id: In(ids) }, relations: { categoria: true } });
  }

  porVendedor(vendedorId: string | null): Promise<Producto[]> {
    const consulta = this.repositorio()
      .createQueryBuilder('p')
      .innerJoinAndSelect('p.categoria', 'c')
      .leftJoinAndSelect('p.especificaciones', 'e')
      .orderBy('p.creadoEn', 'DESC')
      .addOrderBy('e.nombre', 'ASC');
    if (vendedorId === null) {
      consulta.where('p.vendedorId IS NULL');
    } else {
      consulta.where('p.vendedorId = :vendedorId', { vendedorId });
    }
    return consulta.getMany();
  }

  async guardar(producto: Producto): Promise<Producto> {
    const manager = this.transaccion.manager();
    if (producto.id && producto.especificaciones) {
      // Las especificaciones se reemplazan completas al actualizar el producto.
      await manager
        .createQueryBuilder()
        .delete()
        .from(Especificacion)
        .where('producto_id = :id', { id: producto.id })
        .execute();
    }
    return manager.save(producto);
  }
}
