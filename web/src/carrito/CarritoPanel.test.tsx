import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store/store.js';
import { CarritoPanel } from './CarritoPanel.js';
import { agregarProductoAlCarrito } from './carritoSlice.js';

describe('CarritoPanel (RF3)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('limita la cantidad al stock disponible y confirma el pedido', async () => {
    const store = crearStore();
    store.dispatch(
      agregarProductoAlCarrito({
        cooperativaId: 'coop-1',
        producto: { id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, stock: 2 },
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
});
