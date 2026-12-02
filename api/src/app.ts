import express, { type Express } from 'express';
import { errorHandler } from './middlewares/error-handler.middleware.js';
import { crearPedidosMemoriaRepository } from './repositories/pedidos.repository.js';
import { crearPgMock } from './repositories/productos.repository.js';
import { crearPedidosRouter } from './routes/pedidos.routes.js';
import { crearProductosRouter } from './routes/productos.routes.js';
import type { PedidosRepository } from './types/pedidos.types.js';
import type { DbClient } from './types/productos.types.js';

/**
 * Crea la aplicación Express con inyección opcional de `DbClient` y `PedidosRepository`.
 */
export function crearApp(
  db: DbClient = crearPgMock(),
  pedidosRepo: PedidosRepository = crearPedidosMemoriaRepository(),
): Express {
  const app = express();
  app.use(express.json());
  app.use('/productos', crearProductosRouter(db));
  app.use('/pedidos', crearPedidosRouter(pedidosRepo));
  app.use(errorHandler);
  return app;
}
