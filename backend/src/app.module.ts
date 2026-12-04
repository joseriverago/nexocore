import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BaseDatosModule } from './base-datos/base-datos.module';
import { opcionesBaseDatos } from './base-datos/configuracion';
import { CajaModule } from './caja/caja.module';
import { CatalogoModule } from './catalogo/catalogo.module';
import { ComunModule } from './comun/comun.module';
import { CuentasModule } from './cuentas/cuentas.module';
import { LogisticaModule } from './logistica/logistica.module';
import { PedidosModule } from './pedidos/pedidos.module';
import { SaludController } from './salud.controller';

/** Paquete del backend: carga los cinco subsistemas (main.js «executable»). */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({ useFactory: opcionesBaseDatos }),
    ComunModule,
    CatalogoModule,
    PedidosModule,
    CajaModule,
    LogisticaModule,
    CuentasModule,
    BaseDatosModule,
  ],
  controllers: [SaludController],
})
export class AppModule {}
