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

  it('redondea cada subtotal a 2 decimales antes de acumular el total', () => {
    const total = calcularTotal([
      { precio: 10.01, cantidad: 1, descuento: 0.5 },
      { precio: 10.01, cantidad: 1, descuento: 0.5 },
    ]);
    expect(total).toBe(10.02);
  });

  it('redondea una vez por subtotal con precios, descuentos decimales y cantidades mayores a 1', () => {
    const total = calcularTotal([
      { precio: 10.01, cantidad: 3, descuento: 0.15 },
      { precio: 15.01, cantidad: 3, descuento: 0.1 },
    ]);
    expect(total).toBe(66.06);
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
          usuario={{ rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe', token: 'token-ficticio'  }}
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
          usuario={{ rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe', token: 'token-ficticio'  }}
          cooperativaSeleccionada="coop-1"
        />
      </Provider>,
    );

    expect(screen.getByText('Subtotal: $ 2.250 (10% OFF) · máx. 5')).toBeInTheDocument();
    expect(screen.getByText('Total estimado: $ 2.250')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sumar uno de Quinua/i }));
    expect(screen.getByText('Subtotal: $ 4.500 (10% OFF) · máx. 5')).toBeInTheDocument();
    expect(screen.getByText('Total estimado: $ 4.500')).toBeInTheDocument();
  });

  it('muestra el subtotal redondeado por línea consistente con el total para 10.01 × 2 con 50% OFF', () => {
    const store = crearStore();
    store.dispatch(
      agregarProductoAlCarrito({
        cooperativaId: 'coop-1',
        producto: {
          id: 'prod-redondeo',
          nombre: 'Especia andina 100g',
          precio: 10.01,
          descuento: 0.5,
          stock: 5,
        },
      }),
    );

    render(
      <Provider store={store}>
        <CarritoPanel
          usuario={{ rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe', token: 'token-ficticio'  }}
          cooperativaSeleccionada="coop-1"
        />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Sumar uno de Especia andina 100g/i }));

    expect(screen.getByText('Subtotal: $ 10,01 (50% OFF) · máx. 5')).toBeInTheDocument();
    expect(screen.queryByText(/\$ 5,01/)).not.toBeInTheDocument();
    expect(screen.getByText('Total estimado: $ 10,01')).toBeInTheDocument();
  });

  it('sincroniza nombre, precio, descuento y stock al volver a agregar un producto existente', () => {
    const store = crearStore();
    store.dispatch(
      agregarProductoAlCarrito({
        cooperativaId: 'coop-1',
        producto: {
          id: 'prod-1',
          nombre: 'Quinua orgánica 1kg',
          precio: 10000,
          descuento: 0.1,
          stock: 2,
        },
      }),
    );

    store.dispatch(
      agregarProductoAlCarrito({
        cooperativaId: 'coop-1',
        producto: {
          id: 'prod-1',
          nombre: 'Quinua orgánica 1kg (promo)',
          precio: 8000,
          descuento: 0.2,
          stock: 5,
        },
      }),
    );

    expect(store.getState().carrito.items).toEqual([
      {
        productoId: 'prod-1',
        nombre: 'Quinua orgánica 1kg (promo)',
        precio: 8000,
        descuento: 0.2,
        stockDisponible: 5,
        cantidad: 2,
      },
    ]);
  });

  it('reduce la cantidad previa al nuevo stock máximo cuando el stock disminuye', () => {
    const store = crearStore();
    const productoInicial = {
      id: 'prod-1',
      nombre: 'Quinua orgánica 1kg',
      precio: 10000,
      descuento: 0.1,
      stock: 2,
    };

    store.dispatch(agregarProductoAlCarrito({ cooperativaId: 'coop-1', producto: productoInicial }));
    store.dispatch(agregarProductoAlCarrito({ cooperativaId: 'coop-1', producto: productoInicial }));
    expect(store.getState().carrito.items[0]?.cantidad).toBe(2);

    store.dispatch(
      agregarProductoAlCarrito({
        cooperativaId: 'coop-1',
        producto: {
          id: 'prod-1',
          nombre: 'Quinua orgánica 1kg',
          precio: 8000,
          descuento: 0.2,
          stock: 1,
        },
      }),
    );

    expect(store.getState().carrito.items).toEqual([
      {
        productoId: 'prod-1',
        nombre: 'Quinua orgánica 1kg',
        precio: 8000,
        descuento: 0.2,
        stockDisponible: 1,
        cantidad: 1,
      },
    ]);
  });

  it('retira el producto del carrito si al volver a agregarlo su stock actualizado es 0', () => {
    const store = crearStore();
    store.dispatch(
      agregarProductoAlCarrito({
        cooperativaId: 'coop-1',
        producto: {
          id: 'prod-1',
          nombre: 'Quinua orgánica 1kg',
          precio: 10000,
          descuento: 0.1,
          stock: 2,
        },
      }),
    );

    store.dispatch(
      agregarProductoAlCarrito({
        cooperativaId: 'coop-1',
        producto: {
          id: 'prod-1',
          nombre: 'Quinua orgánica 1kg',
          precio: 10000,
          descuento: 0.1,
          stock: 0,
        },
      }),
    );

    expect(store.getState().carrito.items).toEqual([]);
  });
});
