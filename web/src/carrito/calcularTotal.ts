export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

function redondearMoneda(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/**
 * Calcula el total del carrito aplicando descuentos por ítem y redondeando cada subtotal
 * a 2 decimales antes de acumular, con el mismo criterio monetario que el servidor.
 */
export function calcularTotal(items: readonly ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error('Cantidad inválida');
    }

    const descuento = item.descuento ?? 0;
    const subtotal = redondearMoneda(item.precio * item.cantidad * (1 - descuento));
    total += subtotal;
  }

  return redondearMoneda(total);
}
