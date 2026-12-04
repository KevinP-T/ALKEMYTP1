import { Router } from 'express';
import { crearPedidosController } from '../controllers/pedidos.controller.js';
import type { PedidosRepository } from '../types/pedidos.types.js';

/**
 * Router de pedidos (`POST /pedidos`, `GET /pedidos/:id`).
 */
export function crearPedidosRouter(repo: PedidosRepository): Router {
  const router = Router();
  const controller = crearPedidosController(repo);

  router.post('/', controller.crear);
  router.get('/:id', controller.obtenerPorId);

  return router;
}
