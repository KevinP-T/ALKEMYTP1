import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { calcularTotal } from '../src/carrito/calcularTotal.js';
import { CarritoPanel } from '../src/carrito/CarritoPanel.js';
import { agregarProductoAlCarrito } from '../src/carrito/carritoSlice.js';
import { crearStore } from '../src/store/store.js';

describe('RF3 · Cálculo de totales (calcularTotal)', () => {
  it('devuelve 0 cuando el carrito está vacío', () => {
    expect(calcularTotal([])).toBe(0);
  });

  it('calcula el total de un producto con descuento redondeado a 2 decimales', () => {
    const total = calcularTotal([{ precio: 100.33, cantidad: 2, descuento: 0.15 }]);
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

describe('RF3 · CarritoPanel y confirmación de pedido', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('limita la cantidad al stock disponible y confirma el pedido', async () => {
    const store = crearStore();
    store.dispatch(
      agregarProductoAlCarrito({
        cooperativaId: 'coop-1',
        producto: { id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0, stock: 2 },
      }),
    );

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'ped-10', pedidos: [], productos: [], pagina: 1, porPagina: 20 }),
    } as Response);

    render(
      <Provider store={store}>
        <CarritoPanel
          usuario={{ rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe' }}
          cooperativaSeleccionada="coop-1"
        />
      </Provider>,
    );

    const btnSumar = screen.getByRole('button', { name: /Sumar uno de Quinua/i });
    fireEvent.click(btnSumar);
    expect(btnSumar).toBeDisabled();
    expect(screen.getByText('Total estimado: $ 5.000')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }));
    expect(await screen.findByRole('status')).toHaveTextContent('ped-10');
    expect(fetchMock).toHaveBeenCalledWith(
      '/pedidos',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('aplica el descuento del producto al calcular el total estimado en el carrito', () => {
    const store = crearStore();
    store.dispatch(
      agregarProductoAlCarrito({
        cooperativaId: 'coop-1',
        producto: { id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 5 },
      }),
    );

    render(
      <Provider store={store}>
        <CarritoPanel
          usuario={{ rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe' }}
          cooperativaSeleccionada="coop-1"
        />
      </Provider>,
    );

    expect(screen.getByText('$ 2.250 (10% OFF) · máx. 5')).toBeInTheDocument();
    expect(screen.getByText('Total estimado: $ 2.250')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sumar uno de Quinua/i }));
    expect(screen.getByText('Total estimado: $ 4.500')).toBeInTheDocument();
  });
});
