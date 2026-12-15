import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { vi } from 'vitest';
import { App } from '../../src/App.js';
import type { UsuarioSesion } from '../../src/api/client.js';
import { iniciarSesion } from '../../src/auth/authSlice.js';
import { crearStore } from '../../src/store/store.js';

function RutaActual() {
  const { pathname } = useLocation();
  return <output data-testid="ruta-actual">{pathname}</output>;
}

/**
 * Configura un mock estándar de `fetch` para los endpoints del backend en tests de rutas.
 */
export function crearFetchMock() {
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
            ? [{ id: 'prod-4', nombre: 'Papines andinos 2kg', precio: 3200, descuento: 0, stock: 8 }]
            : [{ id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 12 }],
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

/**
 * Monta `<App />` con Redux y `MemoryRouter` en una ruta inicial y usuario opcional.
 */
export function renderAppEnRuta(rutaInicial: string, usuario?: UsuarioSesion) {
  const store = crearStore();
  if (usuario) {
    store.dispatch(
      iniciarSesion.fulfilled(usuario, 'test-auth', {
        rol: usuario.rol,
        email: usuario.email,
        nombre: usuario.nombre,
      }),
    );
  }

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[rutaInicial]}>
        <App />
        <RutaActual />
      </MemoryRouter>
    </Provider>,
  );
}
