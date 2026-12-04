import './comun/entorno';
import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { FiltroErrores } from './comun/filtro-errores';
import { crearValidationPipe } from './comun/validacion';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Render atiende detrás de un proxy: se confía solo en el primer salto.
  app.set('trust proxy', 1);

  // Orden de los controles (Figura 42): Helmet y CORS → guards → ValidationPipe → controlador.
  app.use(helmet());
  const origenes = (process.env.CORS_ORIGIN ?? 'http://localhost:3000')
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean);
  app.enableCors({ origin: origenes, methods: ['GET', 'POST', 'PATCH', 'DELETE'] });
  app.useGlobalPipes(crearValidationPipe());
  app.useGlobalFilters(new FiltroErrores());
  app.enableShutdownHooks();

  const puerto = Number(process.env.PORT ?? 4000);
  await app.listen(puerto, '0.0.0.0');
  new Logger('NexoCore').log(`API escuchando en el puerto ${puerto}`);
}

bootstrap();
