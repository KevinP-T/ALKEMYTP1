export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export interface Cooperativa {
  id: string;
  nombre: string;
  activa: boolean;
}

export interface ProductoPedido {
  id: string;
  cooperativaId: string;
  nombre: string;
  precio: number;
  descuento?: number;
  stock: number;
  activo: boolean;
}

export interface ItemPedidoInput {
  productoId: string;
  cantidad: number;
}

export interface CrearPedidoInput {
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  items: ItemPedidoInput[];
}

export interface ItemPedido {
  productoId: string;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  descuento: number;
  subtotal: number;
}

export interface Pedido {
  id: string;
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  items: ItemPedido[];
  total: number;
  estado: EstadoPedido;
  creadoEn: string;
  actualizadoEn: string;
}

export interface SolicitantePedido {
  usuarioEmail?: string;
  cooperativaId?: string;
}

export interface PedidosRepository {
  buscarCooperativa(id: string): Cooperativa | undefined;
  buscarProducto(id: string): ProductoPedido | undefined;
  descontarStock(productoId: string, cantidad: number): void;
  guardarPedido(pedido: Pedido): Pedido;
  buscarPedidoPorId(id: string): Pedido | undefined;
  listarPorCooperativa(cooperativaId: string): Pedido[];
  listarPorComprador(email: string): Pedido[];
  actualizarEstado(id: string, estado: EstadoPedido, actualizadoEn: string): Pedido | undefined;
  siguienteId(): string;
}
