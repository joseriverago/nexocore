import { Module } from '@nestjs/common';
import { CuentasModule } from '../cuentas/cuentas.module';
import { DespachosController } from './controller/despachos.controller';
import { InventarioController } from './controller/inventario.controller';
import { DespachoRepository, IDESPACHO_REPOSITORY } from './repository/despacho.repository';
import { IINVENTARIO_REPOSITORY, InventarioRepository } from './repository/inventario.repository';
import { ILOGISTICA } from './service/logistica.interface';
import { LogisticaService } from './service/logistica.service';

@Module({
  imports: [CuentasModule],
  controllers: [InventarioController, DespachosController],
  providers: [
    LogisticaService,
    { provide: ILOGISTICA, useExisting: LogisticaService },
    { provide: IINVENTARIO_REPOSITORY, useClass: InventarioRepository },
    { provide: IDESPACHO_REPOSITORY, useClass: DespachoRepository },
  ],
  exports: [ILOGISTICA],
})
export class LogisticaModule {}
