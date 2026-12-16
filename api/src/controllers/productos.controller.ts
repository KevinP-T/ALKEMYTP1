import type { NextFunction, Request, Response } from 'express';
import { extraerSolicitante, requerirCooperativa } from '../middlewares/auth.middleware.js';
import {
  listarProductosPorCooperativa,
  POR_PAGINA,
  type ProductosGestionRepository,
} from '../repositories/productos.repository.js';
import type { DbClient, ProductosResponse } from '../types/productos.types.js';
import {
  validarActualizarProducto,
  validarConsultaProductos,
  validarCrearProducto,
  validarProductoId,
} from '../validators/productos.validator.js';

/**
 * Construye los controladores de productos (`/productos`).
 * Incluye consulta pública paginada y ABM autenticado por cooperativa (RF2).
 */
export function crearProductosController(
  db: DbClient,
  gestionRepo?: ProductosGestionRepository,
) {
  return {
    async obtenerPublicos(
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
    },

    async listarGestion(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const cooperativaId = requerirCooperativa(await extraerSolicitante(req));
        if (!gestionRepo) {
          throw new Error('Repositorio de gestión de productos no configurado.');
        }
        const productos = gestionRepo.listarPorCooperativa(cooperativaId);
        res.status(200).json({ productos });
      } catch (err) {
        next(err);
      }
    },

    async crear(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const cooperativaId = requerirCooperativa(await extraerSolicitante(req));
        const input = validarCrearProducto(req.body);
        if (!gestionRepo) {
          throw new Error('Repositorio de gestión de productos no configurado.');
        }
        const producto = gestionRepo.crear(cooperativaId, input);
        res.status(201).json(producto);
      } catch (err) {
        next(err);
      }
    },

    async actualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const cooperativaId = requerirCooperativa(await extraerSolicitante(req));
        const id = validarProductoId(req.params.id);
        const cambios = validarActualizarProducto(req.body);
        if (!gestionRepo) {
          throw new Error('Repositorio de gestión de productos no configurado.');
        }
        const producto = gestionRepo.actualizar(id, cooperativaId, cambios);
        res.status(200).json(producto);
      } catch (err) {
        next(err);
      }
    },

    async eliminar(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const cooperativaId = requerirCooperativa(await extraerSolicitante(req));
        const id = validarProductoId(req.params.id);
        if (!gestionRepo) {
          throw new Error('Repositorio de gestión de productos no configurado.');
        }
        gestionRepo.eliminar(id, cooperativaId);
        res.status(200).json({ eliminado: true, id });
      } catch (err) {
        next(err);
      }
    },
  };
}
