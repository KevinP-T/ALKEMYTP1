import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearFetchMock, renderAppEnRuta } from './helpers/renderApp.js';

describe('RF1 · Login por rol y protección de rutas', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('redirige a /login cuando no hay sesión iniciada', async () => {
    crearFetchMock();

    renderAppEnRuta('/comprador/catalogo/coop-1');

    expect(await screen.findByRole('heading', { name: 'Ingresá a Feria Andina' })).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/login');
  });

  it('muestra el error real en /login si falla /cooperativas sin mostrar cooperativas hardcodeadas', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('/cooperativas')) {
        return {
          ok: false,
          status: 500,
          json: async () => ({
            error: { codigo: 'ERROR_INTERNO', mensaje: 'Falló la consulta de cooperativas.' },
          }),
        } as Response;
      }
      return { ok: true, json: async () => ({}) } as Response;
    });

    renderAppEnRuta('/login');

    expect(await screen.findByRole('alert')).toHaveTextContent('Falló la consulta de cooperativas.');
    expect(screen.queryByText(/Manos de la Quebrada/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Purmamarca/)).not.toBeInTheDocument();
  });

  it('bloquea el acceso a otra cooperativa en la URL y redirige a la cooperativa propia', async () => {
    crearFetchMock();

    renderAppEnRuta('/cooperativa/coop-2/ventas', {
      rol: 'cooperativa',
      token: 'token-ficticio',
      email: 'quebrada@feria.local',
      nombre: 'Manos de la Quebrada',
      cooperativaId: 'coop-1',
    });

    expect(await screen.findByText('Quinua orgánica 1kg')).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/cooperativa/coop-1/productos');
  });
});
