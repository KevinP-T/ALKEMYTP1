import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store/store.js';
import { GestionPedidos } from './GestionPedidos.js';

describe('GestionPedidos (RF4)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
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
