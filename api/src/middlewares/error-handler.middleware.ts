import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/app-error.js';

/**
 * Middleware centralizado de errores.
 * Devuelve el formato uniforme `{ error: { codigo, mensaje } }` y oculta detalles internos ante fallas 500.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.status).json({
      error: {
        codigo: err.codigo,
        mensaje: err.message,
      },
    });
    return;
  }

  res.status(500).json({
    error: {
      codigo: 'ERROR_INTERNO',
      mensaje: 'Ocurrió un error interno al procesar la solicitud.',
    },
  });
}
