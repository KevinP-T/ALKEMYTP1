import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GestionPedidos } from '../src/cooperativa/GestionPedidos.js';
import { crearStore } from '../src/store/store.js';
import { crearFetchMock, renderAppEnRuta } from './helpers/renderApp.js';

describe('RF4 · Seguimiento y avance de estado de pedidos', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('permite al comprador navegar a Mis pedidos', async () => {
    crearFetchMock();

    renderAppEnRuta('/comprador/catalogo/coop-1', {
      rol: 'comprador',
      token: 'token-ficticio',
      email: 'ana@example.com',
      nombre: 'Ana Quispe',
    });

    expect(await screen.findByRole('heading', { name: 'Quinua orgánica 1kg' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Mis pedidos' }));
    expect(await screen.findByText('Todavía no hay pedidos registrados.')).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/comprador/pedidos');
  });

  it('permite a la cooperativa navegar a la pestaña Pedidos recibidos', async () => {
    crearFetchMock();

    renderAppEnRuta('/cooperativa/coop-1/productos', {
      rol: 'cooperativa',
      token: 'token-ficticio',
      email: 'quebrada@feria.local',
      nombre: 'Manos de la Quebrada',
      cooperativaId: 'coop-1',
    });

    expect(await screen.findByText('Quinua orgánica 1kg')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Pedidos recibidos' }));
    expect(await screen.findByText('Todavía no hay pedidos registrados.')).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/cooperativa/coop-1/pedidos');
  });

  it('permite a la cooperativa avanzar un pedido de recibido a preparado', async () => {
    const pedidoInicial = {
      id: 'ped-1',
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [
        {
          productoId: 'prod-1',
          nombreProducto: 'Quinua orgánica 1kg',
          cantidad: 2,
          precioUnitario: 2500,
          descuento: 0.1,
          subtotal: 4500,
        },
      ],
      total: 4500,
      estado: 'recibido',
      creadoEn: '2026-12-04T15:00:00.000Z',
      actualizadoEn: '2026-12-04T15:00:00.000Z',
    };

    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ pedidos: [pedidoInicial] }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ...pedidoInicial, estado: 'preparado' }),
      } as Response);

    render(
      <Provider store={crearStore()}>
        <GestionPedidos
          usuario={{
            rol: 'cooperativa',
            token: 'token-ficticio',
            email: 'quebrada@feria.local',
            nombre: 'Manos de la Quebrada',
            cooperativaId: 'coop-1',
          }}
        />
      </Provider>,
    );

    const boton = await screen.findByRole('button', { name: 'Marcar como preparado' });
    fireEvent.click(boton);

    expect(await screen.findByText('preparado')).toBeInTheDocument();
  });
});
