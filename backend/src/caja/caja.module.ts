import { Module } from '@nestjs/common';
import { CajaController } from './controller/caja.controller';
import {
  ComprobanteRepository,
  CuponRepository,
  ICOMPROBANTE_REPOSITORY,
  ICUPON_REPOSITORY,
  IPAGO_REPOSITORY,
  PagoRepository,
} from './repository/caja.repositories';
import { ICAJA } from './service/caja.interface';
import { CajaService } from './service/caja.service';
import { IPASARELA_PAGO } from './service/pasarela-pago.interface';
import { StripePasarela } from './service/stripe-pasarela';

@Module({
  controllers: [CajaController],
  providers: [
    CajaService,
    { provide: ICAJA, useExisting: CajaService },
    { provide: IPASARELA_PAGO, useClass: StripePasarela },
    { provide: IPAGO_REPOSITORY, useClass: PagoRepository },
    { provide: ICOMPROBANTE_REPOSITORY, useClass: ComprobanteRepository },
    { provide: ICUPON_REPOSITORY, useClass: CuponRepository },
  ],
  exports: [ICAJA],
})
export class CajaModule {}
