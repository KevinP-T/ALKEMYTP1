import type { NextFunction, Request, Response } from 'express';
import { listarProductosPorCooperativa, POR_PAGINA } from '../repositories/productos.repository.js';
import type { DbClient, ProductosResponse } from '../types/productos.types.js';
import { validarConsultaProductos } from '../validators/productos.validator.js';

/**
 * Construye el controlador de `GET /productos`.
 * Valida los query params, consulta el repositorio SQL parametrizado y responde `{ productos, pagina, porPagina }`.
 */
export function crearObtenerProductosController(db: DbClient) {
  return async function obtenerProductosController(
    req: Request,
    res: Response<ProductosResponse>,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { cooperativaId, pagina } = validarConsultaProductos(req.query as Record<string, unknown>);
      const productos = await listarProductosPorCooperativa(db, cooperativaId, pagina);

      res.status(200).json({
        productos,
        pagina,
        porPagina: POR_PAGINA,
      });
    } catch (err) {
      next(err);
    }
  };
}
