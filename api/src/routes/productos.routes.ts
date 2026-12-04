import { Router } from 'express';
import { crearProductosController } from '../controllers/productos.controller.js';
import type { ProductosGestionRepository } from '../repositories/productos.repository.js';
import type { DbClient } from '../types/productos.types.js';

/**
 * Router de productos (`/productos`).
 *
 * Endpoints:
 * - `GET /productos?cooperativaId=<id>&pagina=<n>`: catálogo público paginado de a 20.
 * - `GET /productos/gestion`: listado completo para la cooperativa autenticada.
 * - `POST /productos`: alta de producto en la cooperativa autenticada.
 * - `PATCH /productos/:id`: actualización de producto propio.
 * - `DELETE /productos/:id`: baja lógica de producto propio.
 */
export function crearProductosRouter(
  db: DbClient,
  gestionRepo?: ProductosGestionRepository,
): Router {
  const router = Router();
  const controller = crearProductosController(db, gestionRepo);

  router.get('/', controller.obtenerPublicos);
  router.get('/gestion', controller.listarGestion);
  router.post('/', controller.crear);
  router.patch('/:id', controller.actualizar);
  router.delete('/:id', controller.eliminar);

  return router;
}
