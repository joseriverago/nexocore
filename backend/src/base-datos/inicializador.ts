import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Inject, Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ICATALOGO, ICatalogo } from '../catalogo/service/catalogo.interface';
import { Semilla } from './semilla';

const CANDADO = 20261128;

/**
 * Al iniciar la API: si la base de datos está vacía ejecuta esquema.sql y, si
 * no hay categorías, carga los datos de demostración. En Render no hay consola
 * para correr scripts y la base de datos no acepta conexiones externas, así
 * que la propia API prepara su base de datos.
 */
@Injectable()
export class InicializadorBaseDatos implements OnApplicationBootstrap {
  private readonly logger = new Logger('BaseDatos');

  constructor(
    private readonly dataSource: DataSource,
    private readonly semilla: Semilla,
    @Inject(ICATALOGO) private readonly catalogo: ICatalogo,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    // El candado es de sesión: se toma y se libera en la misma conexión.
    const conexion = this.dataSource.createQueryRunner();
    await conexion.connect();
    await conexion.query('SELECT pg_advisory_lock($1)', [CANDADO]);
    try {
      const [{ existe }] = await this.dataSource.query(
        `SELECT to_regclass('public.producto') IS NOT NULL AS existe`,
      );
      if (!existe) {
        const ruta = join(__dirname, '..', '..', 'base-datos', 'esquema.sql');
        await this.dataSource.query(readFileSync(ruta, 'utf8'));
        this.logger.log('Esquema creado con base-datos/esquema.sql');
      }
      await this.prepararBusqueda();
      const [{ total }] = await this.dataSource.query('SELECT COUNT(*)::int AS total FROM categoria');
      if (total === 0 && process.env.SEMILLA !== 'false') {
        await this.semilla.cargar();
      }
      const completados = await this.catalogo.completarTextosDeBusqueda();
      if (completados > 0) {
        this.logger.log(`Texto de búsqueda armado para ${completados} productos`);
      }
    } finally {
      await conexion.query('SELECT pg_advisory_unlock($1)', [CANDADO]);
      await conexion.release();
    }
  }

  /**
   * Búsqueda aproximada (HU-03): la columna busqueda, la extensión pg_trgm y el índice GIN de
   * trigramas. Todo es idempotente, así que también actualiza una base de datos creada antes.
   * Si la extensión no se puede activar, la búsqueda pide que aparezcan todas las palabras.
   */
  private async prepararBusqueda(): Promise<void> {
    await this.dataSource.query(`ALTER TABLE producto ADD COLUMN IF NOT EXISTS busqueda text NOT NULL DEFAULT ''`);
    try {
      await this.dataSource.query('CREATE EXTENSION IF NOT EXISTS pg_trgm');
      await this.dataSource.query(
        'CREATE INDEX IF NOT EXISTS producto_busqueda_trgm ON producto USING gin (busqueda gin_trgm_ops)',
      );
    } catch (error) {
      this.logger.warn(`Sin pg_trgm (${(error as Error).message}): la búsqueda pedirá todas las palabras`);
    }
  }
}
