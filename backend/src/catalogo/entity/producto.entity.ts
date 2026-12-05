import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { decimal, normalizar } from '../../comun/utilidades';
import { Categoria } from './categoria.entity';
import { Especificacion } from './especificacion.entity';

export interface DatosProducto {
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoriaId: string;
  imagenUrl?: string;
  destacado?: boolean;
  activo?: boolean;
  especificaciones?: Array<{ nombre: string; valor: string }>;
}

@Entity('producto')
export class Producto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 90, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 120 })
  nombre: string;

  @Column({ type: 'text' })
  descripcion: string;

  /** Precio en soles, IGV incluido. */
  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: decimal })
  precio: number;

  @Column({ name: 'imagen_url', type: 'varchar', length: 300 })
  imagenUrl: string;

  @Column({ type: 'boolean', default: false })
  destacado: boolean;

  @Column({ type: 'boolean', default: true })
  activo: boolean;

  /** Vendedor que publica el producto; null para los productos de la tienda NexoCore. */
  @Column({ name: 'vendedor_id', type: 'uuid', nullable: true })
  vendedorId: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  /**
   * Todo lo que se puede buscar del producto, en minúsculas y sin tildes: nombre, categoría,
   * vendedor, especificaciones y descripción. Lo indexa un índice GIN de trigramas (pg_trgm).
   */
  @Column({ type: 'text', default: '' })
  busqueda: string;

  /** Relevancia (0 a 1) frente al texto buscado. Solo la calcula la búsqueda; no se guarda. */
  relevancia?: number;

  @ManyToOne(() => Categoria, (categoria) => categoria.productos, { nullable: false })
  @JoinColumn({ name: 'categoria_id' })
  categoria: Categoria;

  @OneToMany(() => Especificacion, (e) => e.producto, { cascade: true })
  especificaciones: Especificacion[];

  /** Un producto se muestra en el catálogo si está activo y tiene nombre y precio válidos. */
  esPublicable(): boolean {
    return this.activo && this.nombre.trim().length > 0 && this.precio > 0;
  }

  perteneceA(vendedorId: string | null): boolean {
    return this.vendedorId === vendedorId;
  }

  /** Arma el texto de búsqueda. Necesita la categoría y las especificaciones cargadas. */
  indexarBusqueda(vendedor: string): void {
    const partes = [
      this.nombre,
      this.categoria?.nombre ?? '',
      vendedor,
      ...(this.especificaciones ?? []).map((e) => `${e.nombre} ${e.valor}`),
      this.descripcion,
    ];
    this.busqueda = normalizar(partes.join(' ')).replace(/\s+/g, ' ');
  }

  /** Aplica solo los datos recibidos; lo que no llega se conserva. */
  actualizar(datos: Partial<DatosProducto>): void {
    if (datos.nombre !== undefined) this.nombre = datos.nombre.trim();
    if (datos.descripcion !== undefined) this.descripcion = datos.descripcion.trim();
    if (datos.precio !== undefined) this.precio = datos.precio;
    if (datos.imagenUrl) this.imagenUrl = datos.imagenUrl;
    if (datos.activo !== undefined) this.activo = datos.activo;
    if (datos.especificaciones) {
      this.especificaciones = datos.especificaciones.map((e) =>
        Object.assign(new Especificacion(), { nombre: e.nombre.trim(), valor: e.valor.trim() }),
      );
    }
  }
}
