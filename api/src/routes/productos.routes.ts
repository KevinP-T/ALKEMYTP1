import { Router } from 'express';
import { crearObtenerProductosController } from '../controllers/productos.controller.js';
import type { DbClient } from '../types/productos.types.js';

/**
 * Router de productos.
 *
 * Endpoints:
 * - `GET /productos?cooperativaId=<id>&pagina=<n>`: lista hasta 20 productos activos por página.
 */
export function crearProductosRouter(db: DbClient): Router {
  const router = Router();
  router.get('/', crearObtenerProductosController(db));
  return router;
}
