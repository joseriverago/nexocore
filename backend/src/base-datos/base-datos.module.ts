import { Module } from '@nestjs/common';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { CuentasModule } from '../cuentas/cuentas.module';
import { LogisticaModule } from '../logistica/logistica.module';
import { PedidosModule } from '../pedidos/pedidos.module';
import { ServicioCifrado } from '../cuentas/service/servicio-cifrado';
import { InicializadorBaseDatos } from './inicializador';
import { Semilla } from './semilla';

@Module({
  imports: [CatalogoModule, CuentasModule, PedidosModule, LogisticaModule],
  providers: [InicializadorBaseDatos, Semilla, ServicioCifrado],
})
export class BaseDatosModule {}
