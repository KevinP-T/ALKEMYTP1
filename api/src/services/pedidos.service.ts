import { AppError } from '../errors/app-error.js';
import type {
  CrearPedidoInput,
  EstadoPedido,
  ItemPedido,
  ItemPedidoInput,
  Pedido,
  PedidosRepository,
  SolicitantePedido,
} from '../types/pedidos.types.js';

const TRANSICIONES_PERMITIDAS: Record<EstadoPedido, EstadoPedido | null> = {
  recibido: 'preparado',
  preparado: 'entregado',
  entregado: null,
};

/**
 * Redondea un monto monetario a 2 decimales evitando imprecisiones de punto flotante.
 */
function redondearMoneda(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/**
 * Verifica que la cooperativa exista y esté activa antes de aceptar un pedido.
 */
function validarCooperativaActiva(repo: PedidosRepository, cooperativaId: string): void {
  const cooperativa = repo.buscarCooperativa(cooperativaId);
  if (!cooperativa) {
    throw new AppError(404, 'COOPERATIVA_NO_ENCONTRADA', 'La cooperativa indicada no existe.');
  }
  if (!cooperativa.activa) {
    throw new AppError(422, 'COOPERATIVA_INACTIVA', 'La cooperativa indicada no se encuentra activa.');
  }
}

/**
 * Valida reglas de negocio de un ítem (existencia, pertenencia, descuento, precio y stock)
 * y devuelve el snapshot calculado con subtotal redondeado.
 */
function procesarItemPedido(
  repo: PedidosRepository,
  cooperativaId: string,
  itemInput: ItemPedidoInput,
): ItemPedido {
  const producto = repo.buscarProducto(itemInput.productoId);
  if (!producto) {
    throw new AppError(404, 'PRODUCTO_NO_ENCONTRADO', `El producto ${itemInput.productoId} no existe.`);
  }
  if (!producto.activo) {
    throw new AppError(422, 'PRODUCTO_INACTIVO', `El producto ${producto.nombre} no está disponible.`);
  }
  if (producto.cooperativaId !== cooperativaId) {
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

  return {
    productoId: producto.id,
    nombreProducto: producto.nombre,
    cantidad: itemInput.cantidad,
    precioUnitario: producto.precio,
    descuento,
    subtotal: redondearMoneda(producto.precio * itemInput.cantidad * (1 - descuento)),
  };
}

/**
 * Crea un nuevo pedido validando existencia de cooperativa y productos,
 * pertenencia a la cooperativa, rangos de descuento, stock disponible y cálculo de total.
 */
export function crearPedido(repo: PedidosRepository, input: CrearPedidoInput): Pedido {
  validarCooperativaActiva(repo, input.cooperativaId);

  const itemsCalculados = input.items.map((item) =>
    procesarItemPedido(repo, input.cooperativaId, item),
  );

  for (const item of itemsCalculados) {
    repo.descontarStock(item.productoId, item.cantidad);
  }

  const totalAcumulado = itemsCalculados.reduce((acc, item) => acc + item.subtotal, 0);
  const ahora = new Date().toISOString();
  const pedido: Pedido = {
    id: repo.siguienteId(),
    cooperativaId: input.cooperativaId,
    compradorNombre: input.compradorNombre,
    compradorEmail: input.compradorEmail,
    items: itemsCalculados,
    total: redondearMoneda(totalAcumulado),
    estado: 'recibido',
    creadoEn: ahora,
    actualizadoEn: ahora,
  };

  return repo.guardarPedido(pedido);
}

/**
 * Lista los pedidos visibles según la identidad del solicitante (cooperativa o comprador).
 */
export function listarPedidos(repo: PedidosRepository, solicitante: SolicitantePedido): Pedido[] {
  const email = solicitante.usuarioEmail?.trim().toLowerCase();
  const coopId = solicitante.cooperativaId?.trim();

  if (!email && !coopId) {
    throw new AppError(401, 'NO_AUTENTICADO', 'Debe identificarse para listar pedidos.');
  }

  if (coopId) {
    return repo.listarPorCooperativa(coopId);
  }

  return repo.listarPorComprador(email!);
}

/**
 * Obtiene un pedido existente validando autenticación y pertenencia del solicitante (OWASP A01).
 */
export function obtenerPedidoPorId(
  repo: PedidosRepository,
  id: string,
  solicitante: SolicitantePedido,
): Pedido {
  const email = solicitante.usuarioEmail?.trim().toLowerCase();
  const coopId = solicitante.cooperativaId?.trim();

  if (!email && !coopId) {
    throw new AppError(401, 'NO_AUTENTICADO', 'Debe identificarse para consultar este pedido.');
  }

  const pedido = repo.buscarPedidoPorId(id);
  if (!pedido) {
    throw new AppError(404, 'PEDIDO_NO_ENCONTRADO', 'El pedido solicitado no existe.');
  }

  const esComprador = Boolean(email && pedido.compradorEmail === email);
  const esCooperativa = Boolean(coopId && pedido.cooperativaId === coopId);
  if (!esComprador && !esCooperativa) {
    throw new AppError(403, 'ACCESO_DENEGADO', 'No tenés permiso para consultar este pedido.');
  }

  return pedido;
}

/**
 * Avanza el estado de un pedido siguiendo el flujo estricto `recibido → preparado → entregado` (RF4).
 * Solo la cooperativa dueña del pedido puede modificarlo.
 */
export function cambiarEstadoPedido(
  repo: PedidosRepository,
  id: string,
  nuevoEstado: EstadoPedido,
  solicitante: SolicitantePedido,
): Pedido {
  const coopId = solicitante.cooperativaId?.trim();
  const email = solicitante.usuarioEmail?.trim().toLowerCase();

  if (!email && !coopId) {
    throw new AppError(401, 'NO_AUTENTICADO', 'Debe iniciar sesión como cooperativa para actualizar un pedido.');
  }
  if (!coopId) {
    throw new AppError(403, 'ACCESO_DENEGADO', 'Solo la cooperativa puede cambiar el estado del pedido.');
  }

  const pedido = repo.buscarPedidoPorId(id);
  if (!pedido) {
    throw new AppError(404, 'PEDIDO_NO_ENCONTRADO', 'El pedido solicitado no existe.');
  }
  if (pedido.cooperativaId !== coopId) {
    throw new AppError(403, 'ACCESO_DENEGADO', 'No podés modificar pedidos de otra cooperativa.');
  }

  const siguienteEsperado = TRANSICIONES_PERMITIDAS[pedido.estado];
  if (siguienteEsperado !== nuevoEstado) {
    throw new AppError(
      409,
      'TRANSICION_ESTADO_INVALIDA',
      `No se puede pasar un pedido de "${pedido.estado}" a "${nuevoEstado}".`,
    );
  }

  const actualizado = repo.actualizarEstado(id, nuevoEstado, new Date().toISOString());
  if (!actualizado) {
    throw new AppError(404, 'PEDIDO_NO_ENCONTRADO', 'El pedido solicitado no existe.');
  }
  return actualizado;
}
