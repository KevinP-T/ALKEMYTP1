import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store/store.js';
import { Catalogo } from './Catalogo.js';

describe('Catalogo', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra el estado de carga y luego renderiza los productos obtenidos desde la API', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        productos: [
          { id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, stock: 12 },
          { id: 'prod-2', nombre: 'Miel de caña 500g', precio: 1800, stock: 0 },
        ],
        pagina: 1,
        porPagina: 20,
      }),
    } as Response);

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId="coop-1" />
      </Provider>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Cargando catálogo...');
    expect(await screen.findByRole('heading', { name: 'Quinua orgánica 1kg' })).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/productos?cooperativaId=coop-1&pagina=1');
  });

  it('muestra el mensaje de error si el endpoint responde un fallo', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: { codigo: 'COOPERATIVA_ID_REQUERIDO', mensaje: 'El parámetro cooperativaId es obligatorio.' },
      }),
    } as Response);

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId="" />
      </Provider>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('El parámetro cooperativaId es obligatorio.');
  });
});
