import { existsSync } from 'node:fs';
import { join } from 'node:path';

// En el equipo de desarrollo las variables se leen del archivo .env.
// En Render se configuran en el panel del servicio y este archivo no existe.
const archivo = join(process.cwd(), '.env');
if (existsSync(archivo)) {
  process.loadEnvFile(archivo);
}

export function variableObligatoria(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) {
    throw new Error(`Falta la variable de entorno ${nombre}. Revisa el archivo .env.example.`);
  }
  return valor;
}
