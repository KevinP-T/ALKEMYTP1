import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App.js';
import { iniciarSesion } from './auth/authSlice.js';
import { crearStore } from './store/store.js';

function RutaActual() {
  const { pathname } = useLocation();
  return <output data-testid="ruta-actual">{pathname}</output>;
}

function crearFetchMock() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input.toString();

    if (url.startsWith('/cooperativas')) {
      return {
        ok: true,
        json: async () => ({
          cooperativas: [
            { id: 'coop-1', nombre: 'Manos de la Quebrada', localidad: 'Purmamarca', email: 'quebrada@feria.local' },
            { id: 'coop-2', nombre: 'Puna Alta', localidad: 'Abra Pampa', email: 'puna@feria.local' },
          ],
        }),
      } as Response;
    }

    if (url.startsWith('/productos/gestion')) {
      return {
        ok: true,
        json: async () => ({
          productos: [
            { id: 'prod-1', cooperativaId: 'coop-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 12 },
          ],
        }),
      } as Response;
    }

    if (url.startsWith('/productos')) {
      const esCoop2 = url.includes('cooperativaId=coop-2');
      return {
        ok: true,
        json: async () => ({
          productos: esCoop2
            ? [{ id: 'prod-4', nombre: 'Papines andinos 2kg', precio: 3200, stock: 8 }]
            : [{ id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, stock: 12 }],
          pagina: 1,
          porPagina: 20,
        }),
      } as Response;
    }

    if (url.startsWith('/pedidos')) {
      return {
        ok: true,
        json: async () => ({ pedidos: [] }),
      } as Response;
    }

    if (url.startsWith('/ventas')) {
      return {
        ok: true,
        json: async () => ({
          cooperativaId: 'coop-1',
          porProducto: [],
          porMes: [],
          totalGeneral: 0,
        }),
      } as Response;
    }

    return { ok: true, json: async () => ({}) } as Response;
  });
}

describe('Enrutamiento parametrizado con react-router-dom', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('redirige a /login cuando no hay sesión iniciada', async () => {
    crearFetchMock();

    render(
      <Provider store={crearStore()}>
        <MemoryRouter initialEntries={['/comprador/catalogo/coop-1']}>
          <App />
          <RutaActual />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByRole('heading', { name: 'Ingresá a Feria Andina' })).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/login');
  });

  it('actualiza el parámetro :cooperativaId en la URL y navega entre pestañas del comprador', async () => {
    const fetchMock = crearFetchMock();
    const store = crearStore();
    store.dispatch(
      iniciarSesion.fulfilled(
        { rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe' },
        'req-comprador',
        { rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe' },
      ),
    );

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/comprador/catalogo/coop-1']}>
          <App />
          <RutaActual />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByRole('heading', { name: 'Quinua orgánica 1kg' })).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/comprador/catalogo/coop-1');

    fireEvent.change(screen.getByLabelText('Cooperativa:'), { target: { value: 'coop-2' } });

    expect(await screen.findByRole('heading', { name: 'Papines andinos 2kg' })).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/comprador/catalogo/coop-2');
    expect(fetchMock).toHaveBeenCalledWith('/productos?cooperativaId=coop-2&pagina=1');

    fireEvent.click(screen.getByRole('link', { name: 'Mis pedidos' }));
    expect(await screen.findByText('Todavía no hay pedidos registrados.')).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/comprador/pedidos');
  });

  it('navega por las rutas de cooperativa y bloquea el acceso a otra cooperativa en la URL', async () => {
    crearFetchMock();
    const store = crearStore();
    store.dispatch(
      iniciarSesion.fulfilled(
        {
          rol: 'cooperativa',
          email: 'quebrada@feria.local',
          nombre: 'Manos de la Quebrada',
          cooperativaId: 'coop-1',
        },
        'req-coop',
        { rol: 'cooperativa', email: 'quebrada@feria.local' },
      ),
    );

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/cooperativa/coop-2/ventas']}>
          <App />
          <RutaActual />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByText('Quinua orgánica 1kg')).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/cooperativa/coop-1/productos');

    fireEvent.click(screen.getByRole('link', { name: 'Pedidos recibidos' }));
    expect(await screen.findByText('Todavía no hay pedidos registrados.')).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/cooperativa/coop-1/pedidos');

    fireEvent.click(screen.getByRole('link', { name: 'Panel de ventas' }));
    expect(await screen.findByText('Total vendido acumulado')).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/cooperativa/coop-1/ventas');
  });

  it('muestra error real en /login si falla /cooperativas sin mostrar cooperativas hardcodeadas', async () => {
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

    render(
      <Provider store={crearStore()}>
        <MemoryRouter initialEntries={['/login']}>
          <App />
          <RutaActual />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Falló la consulta de cooperativas.');
    expect(screen.queryByText(/Manos de la Quebrada/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Purmamarca/)).not.toBeInTheDocument();
  });

  it('muestra alerta si la cooperativa de la URL no existe en lugar de caer a otra', async () => {
    crearFetchMock();
    const store = crearStore();
    store.dispatch(
      iniciarSesion.fulfilled(
        { rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe' },
        'req-comprador',
        { rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe' },
      ),
    );

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/comprador/catalogo/coop-inexistente']}>
          <App />
          <RutaActual />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se encontró la cooperativa solicitada.',
    );
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent(
      '/comprador/catalogo/coop-inexistente',
    );
  });
});
