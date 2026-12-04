import { AppError } from '../errors/app-error.js';
import type { CrearPedidoInput, EstadoPedido, ItemPedidoInput } from '../types/pedidos.types.js';

/**
 * Valida manualmente el payload de `POST /pedidos` según el contrato de `docs/openapi.yaml`.
 */
export function validarCrearPedido(body: unknown): CrearPedidoInput {
  if (typeof body !== 'object' || body === null) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El cuerpo de la solicitud es obligatorio.');
  }

  const data = body as Record<string, unknown>;
  const { cooperativaId, compradorNombre, compradorEmail, items } = data;

  if (typeof cooperativaId !== 'string' || cooperativaId.trim().length === 0) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El campo cooperativaId es obligatorio.');
  }

  if (typeof compradorNombre !== 'string' || compradorNombre.trim().length < 2) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El nombre del comprador debe tener al menos 2 caracteres.');
  }

  if (typeof compradorEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(compradorEmail.trim())) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El email del comprador no tiene un formato válido.');
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError(400, 'ITEMS_INVALIDOS', 'El pedido debe incluir al menos un ítem.');
  }

  const vistos = new Set<string>();
  const itemsValidados: ItemPedidoInput[] = [];

  for (const item of items) {
    if (typeof item !== 'object' || item === null) {
      throw new AppError(400, 'ITEMS_INVALIDOS', 'Cada ítem debe ser un objeto válido.');
    }
    const { productoId, cantidad } = item as Record<string, unknown>;
    if (typeof productoId !== 'string' || productoId.trim().length === 0) {
      throw new AppError(400, 'ITEMS_INVALIDOS', 'Cada ítem debe indicar un productoId válido.');
    }
    if (typeof cantidad !== 'number' || !Number.isInteger(cantidad) || cantidad < 1) {
      throw new AppError(400, 'ITEMS_INVALIDOS', 'La cantidad de cada ítem debe ser un entero mayor o igual a 1.');
    }
    const idLimpio = productoId.trim();
    if (vistos.has(idLimpio)) {
      throw new AppError(400, 'ITEMS_INVALIDOS', `El producto ${idLimpio} está repetido en el pedido.`);
    }
    vistos.add(idLimpio);
    itemsValidados.push({ productoId: idLimpio, cantidad });
  }

  return {
    cooperativaId: cooperativaId.trim(),
    compradorNombre: compradorNombre.trim(),
    compradorEmail: compradorEmail.trim().toLowerCase(),
    items: itemsValidados,
  };
}

/**
 * Valida el parámetro `:id` en `GET /pedidos/:id` y `PATCH /pedidos/:id/estado`.
 */
export function validarPedidoId(rawId: unknown): string {
  if (typeof rawId !== 'string' || rawId.trim().length === 0) {
    throw new AppError(400, 'ID_INVALIDO', 'El id del pedido es obligatorio.');
  }
  return rawId.trim();
}

/**
 * Valida el cuerpo `{ estado }` de `PATCH /pedidos/:id/estado` (RF4).
 */
export function validarCambiarEstadoPedido(body: unknown): EstadoPedido {
  if (typeof body !== 'object' || body === null) {
    throw new AppError(400, 'ESTADO_INVALIDO', 'El campo estado es obligatorio.');
  }
  const { estado } = body as Record<string, unknown>;
  if (estado !== 'recibido' && estado !== 'preparado' && estado !== 'entregado') {
    throw new AppError(
      400,
      'ESTADO_INVALIDO',
      'El estado debe ser "recibido", "preparado" o "entregado".',
    );
  }
  return estado;
}
