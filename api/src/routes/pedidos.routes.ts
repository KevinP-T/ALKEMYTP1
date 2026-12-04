import { Router } from 'express';
import { crearPedidosController } from '../controllers/pedidos.controller.js';
import type { PedidosRepository } from '../types/pedidos.types.js';

/**
 * Router de pedidos (`GET /pedidos`, `POST /pedidos`, `GET /pedidos/:id`, `PATCH /pedidos/:id/estado`).
 */
export function crearPedidosRouter(repo: PedidosRepository): Router {
  const router = Router();
  const controller = crearPedidosController(repo);

  router.get('/', controller.listar);
  router.post('/', controller.crear);
  router.get('/:id', controller.obtenerPorId);
  router.patch('/:id/estado', controller.cambiarEstado);

  return router;
}
