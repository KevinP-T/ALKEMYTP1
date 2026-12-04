import { Router } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { crearAuthController } from '../controllers/auth.controller.js';

/**
 * Rutas de autenticación simple (`/auth/login`) y catálogo de cooperativas (`/cooperativas`).
 */
export function crearAuthRouter(db: DatabaseSync): Router {
  const router = Router();
  const controller = crearAuthController(db);
  router.post('/login', controller.login);
  return router;
}

export function crearCooperativasRouter(db: DatabaseSync): Router {
  const router = Router();
  const controller = crearAuthController(db);
  router.get('/', controller.listarCooperativas);
  return router;
}
