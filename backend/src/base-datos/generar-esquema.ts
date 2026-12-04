/**
 * Genera base-datos/esquema.sql a partir de las entidades.
 * Uso: npm run build && DATABASE_URL=<base de datos vacía> npm run esquema
 */
import '../comun/entorno';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { opcionesBaseDatos } from './configuracion';

async function generar() {
  const fuente = new DataSource(opcionesBaseDatos());
  await fuente.initialize();
  const sql = await fuente.driver.createSchemaBuilder().log();
  await fuente.destroy();

  const sentencias = sql.upQueries.map((q) => `${q.query.trim()};`);
  const contenido = [
    '-- Esquema de la base de datos de NexoCore (PostgreSQL 13 o superior).',
    '-- Generado desde las entidades de TypeORM con: npm run esquema',
    '-- La API lo ejecuta al iniciar si la base de datos está vacía (src/base-datos/inicializador.ts).',
    '',
    'BEGIN;',
    '',
    ...sentencias,
    '',
    'COMMIT;',
    '',
  ].join('\n');
  const destino = join(__dirname, '..', '..', 'base-datos', 'esquema.sql');
  writeFileSync(destino, contenido, 'utf8');
  console.log(`Escrito ${destino} con ${sentencias.length} sentencias`);
}

generar().catch((error) => {
  console.error(error);
  process.exit(1);
});
