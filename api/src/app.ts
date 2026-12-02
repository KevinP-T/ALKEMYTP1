import express, { type Express } from 'express';
import { errorHandler } from './middlewares/error-handler.middleware.js';
import { crearPgMock } from './repositories/productos.repository.js';
import { crearProductosRouter } from './routes/productos.routes.js';
import type { DbClient } from './types/productos.types.js';

/**
 * Crea la aplicación Express con inyección opcional de `DbClient` (mock de `pg` por defecto).
 */
export function crearApp(db: DbClient = crearPgMock()): Express {
  const app = express();
  app.use(express.json());
  app.use('/productos', crearProductosRouter(db));
  app.use(errorHandler);
  return app;
}
