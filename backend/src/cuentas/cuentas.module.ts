import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { variableObligatoria } from '../comun/entorno';
import { ClientesController } from './controller/clientes.controller';
import { SesionGuard } from './controller/sesion.guard';
import { SesionesController } from './controller/sesiones.controller';
import { VendedoresController } from './controller/vendedores.controller';
import { IUSUARIO_REPOSITORY, UsuarioRepository } from './repository/usuario.repository';
import { ICUENTAS } from './service/cuentas.interface';
import { CuentasService } from './service/cuentas.service';
import { ServicioCifrado } from './service/servicio-cifrado';
import { ServicioToken } from './service/servicio-token';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => ({ secret: variableObligatoria('JWT_SECRET') }),
    }),
    // 5 intentos por minuto; solo se aplica donde se usa ThrottlerGuard (POST /sesiones).
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 5 }]),
  ],
  controllers: [SesionesController, ClientesController, VendedoresController],
  providers: [
    CuentasService,
    ServicioCifrado,
    ServicioToken,
    SesionGuard,
    { provide: ICUENTAS, useExisting: CuentasService },
    { provide: IUSUARIO_REPOSITORY, useClass: UsuarioRepository },
  ],
  exports: [ICUENTAS, SesionGuard],
})
export class CuentasModule {}
