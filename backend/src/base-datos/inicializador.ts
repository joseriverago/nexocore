import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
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
      const [{ total }] = await this.dataSource.query('SELECT COUNT(*)::int AS total FROM categoria');
      if (total === 0 && process.env.SEMILLA !== 'false') {
        await this.semilla.cargar();
      }
    } finally {
      await conexion.query('SELECT pg_advisory_unlock($1)', [CANDADO]);
      await conexion.release();
    }
  }
}
