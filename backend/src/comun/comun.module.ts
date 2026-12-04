import { Global, Module } from '@nestjs/common';
import { Transaccion } from './transaccion';

@Global()
@Module({
  providers: [Transaccion],
  exports: [Transaccion],
})
export class ComunModule {}
