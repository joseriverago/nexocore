import { Module } from '@nestjs/common';
import { CajaModule } from '../caja/caja.module';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { CuentasModule } from '../cuentas/cuentas.module';
import { LogisticaModule } from '../logistica/logistica.module';
import { PedidosController } from './controller/pedidos.controller';
import {
  IPEDIDO_REPOSITORY,
  ISUBPEDIDO_REPOSITORY,
  PedidoRepository,
  SubPedidoRepository,
} from './repository/pedido.repository';
import { IPEDIDOS } from './service/pedidos.interface';
import { PedidosService } from './service/pedidos.service';

@Module({
  imports: [CatalogoModule, CajaModule, LogisticaModule, CuentasModule],
  controllers: [PedidosController],
  providers: [
    PedidosService,
    { provide: IPEDIDOS, useExisting: PedidosService },
    { provide: IPEDIDO_REPOSITORY, useClass: PedidoRepository },
    { provide: ISUBPEDIDO_REPOSITORY, useClass: SubPedidoRepository },
  ],
  exports: [IPEDIDOS],
})
export class PedidosModule {}
