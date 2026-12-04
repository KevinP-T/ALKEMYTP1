import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store/store.js';
import { GestionProductos } from './GestionProductos.js';

const usuarioCoop = {
  rol: 'cooperativa' as const,
  email: 'quebrada@feria.local',
  nombre: 'Manos de la Quebrada',
  cooperativaId: 'coop-1',
};

describe('GestionProductos (RF2)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('permite aumentar y disminuir el stock en 1 unidad y no muestra +5 stock', async () => {
    const productoBase = {
      id: 'prod-1',
      cooperativaId: 'coop-1',
      nombre: 'Quinua orgánica 1kg',
      precio: 2500,
      descuento: 0.1,
      stock: 1,
    };

    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ productos: [productoBase] }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ...productoBase, stock: 2 }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ...productoBase, stock: 1 }),
      } as Response);

    render(
      <Provider store={crearStore()}>
        <GestionProductos usuario={usuarioCoop} />
      </Provider>,
    );

    expect(await screen.findByText('Quinua orgánica 1kg')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '+5 stock' })).not.toBeInTheDocument();

    const btnSumar = screen.getByRole('button', { name: 'Aumentar stock de Quinua orgánica 1kg' });
    const btnRestar = screen.getByRole('button', { name: 'Disminuir stock de Quinua orgánica 1kg' });

    fireEvent.click(btnSumar);
    expect(await screen.findByText(/Stock: 2/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/productos/prod-1',
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ stock: 2 }) }),
    );

    fireEvent.click(btnRestar);
    expect(await screen.findByText(/Stock: 1/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      '/productos/prod-1',
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ stock: 1 }) }),
    );
  });

  it('deshabilita disminuir stock cuando el stock es 0', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        productos: [
          {
            id: 'prod-2',
            cooperativaId: 'coop-1',
            nombre: 'Miel de caña 500g',
            precio: 1800,
            descuento: 0,
            stock: 0,
          },
        ],
      }),
    } as Response);

    render(
      <Provider store={crearStore()}>
        <GestionProductos usuario={usuarioCoop} />
      </Provider>,
    );

    const btnRestar = await screen.findByRole('button', {
      name: 'Disminuir stock de Miel de caña 500g',
    });
    expect(btnRestar).toBeDisabled();
  });
});
