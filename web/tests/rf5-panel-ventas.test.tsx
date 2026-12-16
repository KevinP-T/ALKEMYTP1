import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PanelVentas } from '../src/cooperativa/PanelVentas.js';
import { crearStore } from '../src/store/store.js';
import { crearFetchMock, renderAppEnRuta } from './helpers/renderApp.js';

const usuarioCoop = {
  rol: 'cooperativa' as const,
  token: 'token-ficticio',
  email: 'quebrada@feria.local',
  nombre: 'Manos de la Quebrada',
  cooperativaId: 'coop-1',
};

describe('RF5 · Panel de ventas de la cooperativa', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('navega a /cooperativa/coop-1/ventas desde el menú de cooperativa', async () => {
    crearFetchMock();

    renderAppEnRuta('/cooperativa/coop-1/productos', usuarioCoop);

    expect(await screen.findByText('Quinua orgánica 1kg')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Panel de ventas' }));
    expect(await screen.findByText('Total vendido acumulado')).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/cooperativa/coop-1/ventas');
  });

  it('renderiza el resumen acumulado y las tablas por producto y por mes', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        cooperativaId: 'coop-1',
        totalGeneral: 13500,
        porProducto: [
          {
            productoId: 'prod-1',
            nombreProducto: 'Quinua orgánica 1kg',
            unidadesVendidas: 6,
            totalVentas: 13500,
          },
        ],
        porMes: [
          {
            mes: '2026-12',
            cantidadPedidos: 2,
            totalVentas: 13500,
          },
        ],
      }),
    } as Response);

    render(
      <Provider store={crearStore()}>
        <PanelVentas usuario={usuarioCoop} />
      </Provider>,
    );

    expect(await screen.findByText('Ventas por producto')).toBeInTheDocument();
    expect(screen.getByText('Quinua orgánica 1kg')).toBeInTheDocument();
    expect(screen.getByText('2026-12')).toBeInTheDocument();
    expect(screen.getAllByText('$ 13.500').length).toBeGreaterThanOrEqual(1);
  });
});
