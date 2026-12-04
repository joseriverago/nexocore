import { Module } from '@nestjs/common';
import { CuentasModule } from '../cuentas/cuentas.module';
import { LogisticaModule } from '../logistica/logistica.module';
import { CategoriasController } from './controller/categorias.controller';
import { ProductosController } from './controller/productos.controller';
import { CategoriaRepository, ICATEGORIA_REPOSITORY } from './repository/categoria.repository';
import { IPRODUCTO_REPOSITORY, ProductoRepository } from './repository/producto.repository';
import { ICATALOGO } from './service/catalogo.interface';
import { CatalogoService } from './service/catalogo.service';

@Module({
  imports: [LogisticaModule, CuentasModule],
  controllers: [ProductosController, CategoriasController],
  providers: [
    CatalogoService,
    { provide: ICATALOGO, useExisting: CatalogoService },
    { provide: IPRODUCTO_REPOSITORY, useClass: ProductoRepository },
    { provide: ICATEGORIA_REPOSITORY, useClass: CategoriaRepository },
  ],
  exports: [ICATALOGO],
})
export class CatalogoModule {}
