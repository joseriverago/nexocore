import { Controller, Get, Inject } from '@nestjs/common';
import { ICATALOGO, ICatalogo } from '../service/catalogo.interface';

@Controller('categorias')
export class CategoriasController {
  constructor(@Inject(ICATALOGO) private readonly catalogo: ICatalogo) {}

  @Get()
  async listar() {
    return (await this.catalogo.listarCategorias()).map((c) => ({ id: c.id, nombre: c.nombre, slug: c.slug }));
  }
}
