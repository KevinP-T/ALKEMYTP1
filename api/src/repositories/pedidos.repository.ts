import type {
  Cooperativa,
  Pedido,
  PedidosRepository,
  ProductoPedido,
} from '../types/pedidos.types.js';

export interface SeedPedidos {
  cooperativas?: readonly Cooperativa[];
  productos?: readonly ProductoPedido[];
  pedidos?: readonly Pedido[];
}

const COOPERATIVAS_INICIALES: readonly Cooperativa[] = [
  { id: 'coop-1', nombre: 'Cooperativa Quebrada Viva', activa: true },
  { id: 'coop-2', nombre: 'Cooperativa Puna Alta', activa: true },
  { id: 'coop-inactiva', nombre: 'Cooperativa Cerrada', activa: false },
];

const PRODUCTOS_INICIALES: readonly ProductoPedido[] = [
  { id: 'prod-1', cooperativaId: 'coop-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 10, activo: true },
  { id: 'prod-2', cooperativaId: 'coop-1', nombre: 'Miel de caña 500g', precio: 1800, descuento: 0, stock: 0, activo: true },
  { id: 'prod-3', cooperativaId: 'coop-1', nombre: 'Harina de algarroba 500g', precio: 100.33, descuento: 0.15, stock: 5, activo: true },
  { id: 'prod-4', cooperativaId: 'coop-2', nombre: 'Papines andinos 2kg', precio: 3200, descuento: 0, stock: 8, activo: true },
];

/**
 * Repositorio en memoria para tests de integración y ejecución MVP de pedidos.
 */
export function crearPedidosMemoriaRepository(seed: SeedPedidos = {}): PedidosRepository {
  const cooperativas = new Map(
    (seed.cooperativas ?? COOPERATIVAS_INICIALES).map((c) => [c.id, { ...c }]),
  );
  const productos = new Map(
    (seed.productos ?? PRODUCTOS_INICIALES).map((p) => [p.id, { ...p }]),
  );
  const pedidos = new Map(
    (seed.pedidos ?? []).map((p) => [p.id, { ...p, items: p.items.map((i) => ({ ...i })) }]),
  );
  let secuencia = pedidos.size;

  return {
    buscarCooperativa(id: string): Cooperativa | undefined {
      return cooperativas.get(id);
    },
    buscarProducto(id: string): ProductoPedido | undefined {
      return productos.get(id);
    },
    descontarStock(productoId: string, cantidad: number): void {
      const producto = productos.get(productoId);
      if (producto) {
        producto.stock -= cantidad;
      }
    },
    guardarPedido(pedido: Pedido): Pedido {
      pedidos.set(pedido.id, pedido);
      return pedido;
    },
    buscarPedidoPorId(id: string): Pedido | undefined {
      return pedidos.get(id);
    },
    siguienteId(): string {
      secuencia += 1;
      return `ped-${secuencia}`;
    },
  };
}
