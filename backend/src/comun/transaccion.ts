import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';

const contexto = new AsyncLocalStorage<EntityManager>();

/**
 * Unidad de trabajo compartida por los repositorios de todos los módulos.
 * Dentro de ejecutar(), cada repositorio usa el mismo EntityManager, de modo
 * que una operación que pasa por varios subsistemas (por ejemplo, confirmar
 * un pedido) se aplica completa o no se aplica.
 */
@Injectable()
export class Transaccion {
  constructor(private readonly dataSource: DataSource) {}

  manager(): EntityManager {
    return contexto.getStore() ?? this.dataSource.manager;
  }

  async ejecutar<T>(trabajo: () => Promise<T>): Promise<T> {
    if (contexto.getStore()) {
      return trabajo();
    }
    return this.dataSource.transaction((manager) => contexto.run(manager, trabajo));
  }
}
