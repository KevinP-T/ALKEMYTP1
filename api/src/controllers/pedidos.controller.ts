import type { NextFunction, Request, Response } from 'express';
import { extraerSolicitante } from '../middlewares/auth.middleware.js';
import {
  cambiarEstadoPedido,
  crearPedido,
  listarPedidos,
  obtenerPedidoPorId,
} from '../services/pedidos.service.js';
import type { PedidosRepository } from '../types/pedidos.types.js';
import {
  validarCambiarEstadoPedido,
  validarCrearPedido,
  validarPedidoId,
} from '../validators/pedidos.validator.js';

/**
 * Construye los controladores HTTP de pedidos
 * (`GET /pedidos`, `POST /pedidos`, `GET /pedidos/:id`, `PATCH /pedidos/:id/estado`).
 */
export function crearPedidosController(repo: PedidosRepository) {
  return {
    async listar(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { rol, email, cooperativaId } = await extraerSolicitante(req);
        const usuarioEmail = rol === 'comprador' ? email : undefined;
        const pedidos = listarPedidos(repo, { usuarioEmail, cooperativaId });
        res.status(200).json({ pedidos });
      } catch (err) {
        next(err);
      }
    },

    crear(req: Request, res: Response, next: NextFunction): void {
      try {
        const input = validarCrearPedido(req.body);
        const pedido = crearPedido(repo, input);
        res.status(201).json(pedido);
      } catch (err) {
        next(err);
      }
    },

    async obtenerPorId(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { rol, email, cooperativaId } = await extraerSolicitante(req);
        const usuarioEmail = rol === 'comprador' ? email : undefined;
        const id = validarPedidoId(req.params.id);
        const pedido = obtenerPedidoPorId(repo, id, { usuarioEmail, cooperativaId });
        res.status(200).json(pedido);
      } catch (err) {
        next(err);
      }
    },

    async cambiarEstado(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const id = validarPedidoId(req.params.id);
        const estado = validarCambiarEstadoPedido(req.body);
        const { rol, email, cooperativaId } = await extraerSolicitante(req);
        const usuarioEmail = rol === 'comprador' ? email : undefined;
        const pedido = cambiarEstadoPedido(repo, id, estado, { usuarioEmail, cooperativaId });
        res.status(200).json(pedido);
      } catch (err) {
        next(err);
      }
    },
  };
}
