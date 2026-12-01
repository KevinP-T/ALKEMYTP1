import { describe, expect, it } from 'vitest';
import { calcularTotal } from './calcularTotal.js';

describe('calcularTotal', () => {
  it('devuelve 0 cuando el carrito está vacío', () => {
    expect(calcularTotal([])).toBe(0);
  });

  it('calcula el total de un producto con descuento redondeado a 2 decimales', () => {
    const total = calcularTotal([
      { precio: 100.33, cantidad: 2, descuento: 0.15 },
    ]);

    expect(total).toBe(170.56);
  });

  it('lanza Error("Cantidad inválida") si alguna cantidad es negativa', () => {
    expect(() =>
      calcularTotal([
        { precio: 50, cantidad: 1 },
        { precio: 20, cantidad: -2 },
      ]),
    ).toThrowError('Cantidad inválida');
  });
});
