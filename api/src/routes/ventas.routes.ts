import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { crearVentasController } from '../controllers/ventas.controller.js';

/**
 * Router del panel de ventas (`GET /ventas`).
 */
export function crearVentasRouter(db: DatabaseSync): Router {
  const router = Router();
  const controller = crearVentasController(db);
  router.get('/', controller.obtenerResumen);
  return router;
}
