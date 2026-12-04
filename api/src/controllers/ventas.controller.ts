import type { NextFunction, Request, Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { AppError } from '../errors/app-error.js';
import { extraerSolicitante, requerirCooperativa } from '../middlewares/auth.middleware.js';
import { obtenerResumenVentas, type ResumenVentasResponse } from '../repositories/ventas.repository.js';

/**
 * Controlador de `GET /ventas` para el panel de ventas por producto y mes de una cooperativa (RF5).
 */
export function crearVentasController(db: DatabaseSync) {
  return {
    obtenerResumen(req: Request, res: Response<ResumenVentasResponse>, next: NextFunction): void {
      try {
        const cooperativaId = requerirCooperativa(extraerSolicitante(req));
        const queryCoop = typeof req.query.cooperativaId === 'string' ? req.query.cooperativaId.trim() : '';

        if (queryCoop && queryCoop !== cooperativaId) {
          throw new AppError(403, 'ACCESO_DENEGADO', 'Solo podés consultar las ventas de tu propia cooperativa.');
        }

        const resumen = obtenerResumenVentas(db, cooperativaId);
        res.status(200).json(resumen);
      } catch (err) {
        next(err);
      }
    },
  };
}
