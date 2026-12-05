import { Injectable } from '@nestjs/common';
import { In, SelectQueryBuilder } from 'typeorm';
import { Transaccion } from '../../comun/transaccion';
import { escaparLike, palabrasDeBusqueda } from '../../comun/utilidades';
import { Especificacion } from '../entity/especificacion.entity';
import { Producto } from '../entity/producto.entity';

export const IPRODUCTO_REPOSITORY = Symbol('IProductoRepository');

export type OrdenProductos = 'relevancia' | 'precio_asc' | 'precio_desc' | 'recientes';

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
  /** Productos que aún no tienen texto de búsqueda (los creados antes de la búsqueda aproximada). */
  sinTextoDeBusqueda(): Promise<Producto[]>;
  guardarTextoDeBusqueda(id: string, busqueda: string): Promise<void>;
  guardar(producto: Producto): Promise<Producto>;
}

/** Similitud mínima para que un producto aparezca entre los resultados: 0,3 = 30 %. */
export const SIMILITUD_MINIMA = 0.3;

// Vocales con tilde y eñe, para comparar el nombre sin distinguirlas.
const CON_TILDE = 'áéíóúüñàèìòù';
const SIN_TILDE = 'aeiouunaeiou';

@Injectable()
export class ProductoRepository implements IProductoRepository {
  /** Si la base de datos tiene la extensión pg_trgm. Se consulta una sola vez. */
  private hayTrigramas?: Promise<boolean>;

  constructor(private readonly transaccion: Transaccion) {}

  private repositorio() {
    return this.transaccion.manager().getRepository(Producto);
  }

  buscar(filtro: FiltroProductos): Promise<Producto[]> {
    if (filtro.texto?.trim() && !filtro.ids) {
      const palabras = palabrasDeBusqueda(filtro.texto);
      // Un texto sin palabras útiles («%%%», «de la») no encuentra nada.
      if (palabras.length === 0) return Promise.resolve([]);
      // El umbral de pg_trgm se fija solo para la transacción de esta búsqueda.
      return this.transaccion.ejecutar(() => this.buscarPorTexto(filtro, palabras));
    }
    const consulta = this.consultaBase(filtro);
    this.ordenar(consulta, filtro, false);
    return consulta.getMany();
  }

  /**
   * Búsqueda aproximada (HU-03) con pg_trgm. Cada palabra se compara por trigramas con el texto
   * de búsqueda del producto (strict_word_similarity), así que tolera errores de escritura
   * («logitec» encuentra «Logitech») y no importa el orden de las palabras. La relevancia, de 0 a 1,
   * es el promedio de las palabras ponderado por su largo (hasta 6 caracteres), para que «m.2» o
   * «2.0» pesen menos que «nvme». Aparecen los productos que llegan a SIMILITUD_MINIMA y se ordenan
   * de más a menos relevante, con un extra cuando las palabras están en el nombre.
   */
  private async buscarPorTexto(filtro: FiltroProductos, palabras: string[]): Promise<Producto[]> {
    const consulta = this.consultaBase(filtro);
    if (!(await this.trigramasDisponibles())) {
      // Sin pg_trgm: cada palabra tiene que aparecer, en cualquier orden y en cualquier dato del producto.
      palabras.forEach((palabra, i) =>
        consulta.andWhere(`p.busqueda LIKE :like${i}`, { [`like${i}`]: `%${escaparLike(palabra)}%` }),
      );
      this.ordenar(consulta, filtro, false);
      return consulta.getMany();
    }

    // Umbral del operador %>>, que es el que aprovecha el índice GIN de trigramas.
    await this.transaccion
      .manager()
      .query(`SELECT set_config('pg_trgm.strict_word_similarity_threshold', $1, true)`, [String(SIMILITUD_MINIMA)]);
    const parametros: Record<string, unknown> = { minima: SIMILITUD_MINIMA, conTilde: CON_TILDE, sinTilde: SIN_TILDE };
    palabras.forEach((palabra, i) => (parametros[`palabra${i}`] = palabra));
    const pesos = palabras.map((p) => Math.min(6, p.replace(/[^a-z0-9]/g, '').length) || 1);
    const sumaPesos = pesos.reduce((a, b) => a + b, 0);
    const promedio = (texto: string) =>
      `((${palabras.map((_, i) => `${pesos[i]} * strict_word_similarity(:palabra${i}, ${texto})`).join(' + ')}) / ${sumaPesos})`;
    const relevancia = promedio('p.busqueda');
    const enNombre = promedio('translate(lower(p.nombre), :conTilde, :sinTilde)');

    consulta
      .andWhere(`(${palabras.map((_, i) => `p.busqueda %>> :palabra${i}`).join(' OR ')})`)
      .andWhere(`${relevancia} >= :minima`)
      .addSelect(relevancia, 'relevancia')
      .addSelect(`${relevancia} + 0.5 * ${enNombre}`, 'puntaje')
      .setParameters(parametros);
    this.ordenar(consulta, filtro, true);

    const { entities, raw } = await consulta.getRawAndEntities<{ p_id: string; relevancia: string }>();
    const relevancias = new Map(raw.map((fila) => [fila.p_id, Number(fila.relevancia)]));
    for (const producto of entities) {
      producto.relevancia = Math.round((relevancias.get(producto.id) ?? 0) * 100) / 100;
    }
    return entities;
  }

  private consultaBase(filtro: FiltroProductos): SelectQueryBuilder<Producto> {
    const consulta = this.repositorio().createQueryBuilder('p').innerJoinAndSelect('p.categoria', 'c');
    // El listado público solo muestra productos activos. Con ids (carrito e inventario) también
    // vuelven los inactivos, marcados como no disponibles, para avisar en vez de desaparecerlos.
    if (!filtro.ids) {
      consulta.leftJoinAndSelect('p.especificaciones', 'e').where('p.activo = true');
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
    return consulta;
  }

  private ordenar(consulta: SelectQueryBuilder<Producto>, filtro: FiltroProductos, conRelevancia: boolean): void {
    switch (filtro.orden) {
      case 'precio_asc':
        consulta.orderBy('p.precio', 'ASC').addOrderBy('p.nombre', 'ASC');
        break;
      case 'precio_desc':
        consulta.orderBy('p.precio', 'DESC').addOrderBy('p.nombre', 'ASC');
        break;
      case 'recientes':
        consulta.orderBy('p.destacado', 'DESC').addOrderBy('p.creadoEn', 'DESC').addOrderBy('p.nombre', 'ASC');
        break;
      default:
        // Con texto buscado, el orden por defecto es la relevancia.
        if (conRelevancia) {
          consulta.orderBy('puntaje', 'DESC').addOrderBy('p.destacado', 'DESC').addOrderBy('p.nombre', 'ASC');
        } else {
          consulta.orderBy('p.destacado', 'DESC').addOrderBy('p.creadoEn', 'DESC').addOrderBy('p.nombre', 'ASC');
        }
    }
    if (!filtro.ids) consulta.addOrderBy('e.nombre', 'ASC');
  }

  private trigramasDisponibles(): Promise<boolean> {
    this.hayTrigramas ??= this.transaccion
      .manager()
      .query(`SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm') AS hay`)
      .then(([fila]: Array<{ hay: boolean }>) => Boolean(fila?.hay))
      .catch(() => {
        this.hayTrigramas = undefined;
        return false;
      });
    return this.hayTrigramas;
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

  sinTextoDeBusqueda(): Promise<Producto[]> {
    return this.repositorio().find({ where: { busqueda: '' }, relations: { categoria: true, especificaciones: true } });
  }

  async guardarTextoDeBusqueda(id: string, busqueda: string): Promise<void> {
    await this.repositorio().update({ id }, { busqueda });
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
