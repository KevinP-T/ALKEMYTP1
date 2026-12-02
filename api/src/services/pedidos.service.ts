import { AppError } from '../errors/app-error.js';
import type {
  CrearPedidoInput,
  ItemPedido,
  Pedido,
  PedidosRepository,
} from '../types/pedidos.types.js';

/**
 * Redondea un monto monetario a 2 decimales evitando imprecisiones de punto flotante.
 */
function redondearMoneda(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/**
 * Crea un nuevo pedido validando existencia de cooperativa y productos,
 * pertenencia a la cooperativa, rangos de descuento, stock disponible y cálculo de total.
 */
export function crearPedido(repo: PedidosRepository, input: CrearPedidoInput): Pedido {
  const cooperativa = repo.buscarCooperativa(input.cooperativaId);
  if (!cooperativa) {
    throw new AppError(404, 'COOPERATIVA_NO_ENCONTRADA', 'La cooperativa indicada no existe.');
  }
  if (!cooperativa.activa) {
    throw new AppError(422, 'COOPERATIVA_INACTIVA', 'La cooperativa indicada no se encuentra activa.');
  }

  const itemsCalculados: ItemPedido[] = [];
  let totalAcumulado = 0;

  for (const itemInput of input.items) {
    const producto = repo.buscarProducto(itemInput.productoId);
    if (!producto) {
      throw new AppError(404, 'PRODUCTO_NO_ENCONTRADO', `El producto ${itemInput.productoId} no existe.`);
    }
    if (!producto.activo) {
      throw new AppError(422, 'PRODUCTO_INACTIVO', `El producto ${producto.nombre} no está disponible.`);
    }
    if (producto.cooperativaId !== input.cooperativaId) {
      throw new AppError(422, 'PRODUCTO_OTRA_COOPERATIVA', `El producto ${producto.nombre} pertenece a otra cooperativa.`);
    }

    const descuento = producto.descuento ?? 0;
    if (!Number.isFinite(descuento) || descuento < 0 || descuento > 1) {
      throw new AppError(422, 'DESCUENTO_INVALIDO', `El descuento configurado para ${producto.nombre} es inválido.`);
    }
    if (!Number.isFinite(producto.precio) || producto.precio < 0) {
      throw new AppError(422, 'PRECIO_INVALIDO', `El precio configurado para ${producto.nombre} es inválido.`);
    }
    if (producto.stock < itemInput.cantidad) {
      throw new AppError(409, 'STOCK_INSUFICIENTE', `Stock insuficiente para ${producto.nombre}.`);
    }

    const subtotal = redondearMoneda(producto.precio * itemInput.cantidad * (1 - descuento));
    totalAcumulado += subtotal;

    itemsCalculados.push({
      productoId: producto.id,
      nombreProducto: producto.nombre,
      cantidad: itemInput.cantidad,
      precioUnitario: producto.precio,
      descuento,
      subtotal,
    });
  }

  for (const item of itemsCalculados) {
    repo.descontarStock(item.productoId, item.cantidad);
  }

  const ahora = new Date().toISOString();
  const pedido: Pedido = {
    id: repo.siguienteId(),
    cooperativaId: input.cooperativaId,
    compradorNombre: input.compradorNombre,
    compradorEmail: input.compradorEmail,
    items: itemsCalculados,
    total: redondearMoneda(totalAcumulado),
    estado: 'pendiente',
    creadoEn: ahora,
    actualizadoEn: ahora,
  };

  return repo.guardarPedido(pedido);
}

/**
 * Obtiene un pedido existente por su ID.
 */
export function obtenerPedidoPorId(repo: PedidosRepository, id: string): Pedido {
  const pedido = repo.buscarPedidoPorId(id);
  if (!pedido) {
    throw new AppError(404, 'PEDIDO_NO_ENCONTRADO', 'El pedido solicitado no existe.');
  }
  return pedido;
}
