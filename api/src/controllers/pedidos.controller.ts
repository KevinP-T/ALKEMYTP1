import type { NextFunction, Request, Response } from 'express';
import { crearPedido, obtenerPedidoPorId } from '../services/pedidos.service.js';
import type { PedidosRepository } from '../types/pedidos.types.js';
import { validarCrearPedido, validarPedidoId } from '../validators/pedidos.validator.js';

/**
 * Construye los controladores HTTP de pedidos (`POST /pedidos` y `GET /pedidos/:id`).
 */
export function crearPedidosController(repo: PedidosRepository) {
  return {
    crear(req: Request, res: Response, next: NextFunction): void {
      try {
        const input = validarCrearPedido(req.body);
        const pedido = crearPedido(repo, input);
        res.status(201).json(pedido);
      } catch (err) {
        next(err);
      }
    },

    obtenerPorId(req: Request, res: Response, next: NextFunction): void {
      try {
        const id = validarPedidoId(req.params.id);
        const usuarioEmail = req.header('x-usuario-email');
        const cooperativaId = req.header('x-cooperativa-id');
        const pedido = obtenerPedidoPorId(repo, id, { usuarioEmail, cooperativaId });
        res.status(200).json(pedido);
      } catch (err) {
        next(err);
      }
    },
  };
}
