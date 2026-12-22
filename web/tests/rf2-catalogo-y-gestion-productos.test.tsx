import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Catalogo } from '../src/catalogo/Catalogo.js';
import { TarjetaProducto } from '../src/catalogo/TarjetaProducto.js';
import { GestionProductos } from '../src/cooperativa/GestionProductos.js';
import { crearStore } from '../src/store/store.js';
import { crearFetchMock, renderAppEnRuta } from './helpers/renderApp.js';

const usuarioCoop = {
  rol: 'cooperativa' as const,
  token: 'token-ficticio',
  email: 'quebrada@feria.local',
  nombre: 'Manos de la Quebrada',
  cooperativaId: 'coop-1',
};

const usuarioComprador = {
  rol: 'comprador' as const,
  token: 'token-ficticio',
  email: 'ana@example.com',
  nombre: 'Ana Quispe',
};

describe('RF2 · TarjetaProducto', () => {
  it('muestra nombre, precio en pesos y stock disponible sin etiqueta de descuento cuando descuento es 0', () => {
    const { container } = render(
      <TarjetaProducto
        producto={{ id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0, stock: 12 }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Quinua orgánica 1kg' })).toBeInTheDocument();
    expect(screen.getByText('$ 2.500')).toBeInTheDocument();
    expect(screen.getByText('Stock: 12')).toBeInTheDocument();
    expect(screen.queryByText('Sin stock')).not.toBeInTheDocument();
    expect(screen.queryByText(/% OFF/)).not.toBeInTheDocument();
    expect(container.querySelector('del')).toBeNull();
  });

  it('muestra precio original tachado, precio final y etiqueta % OFF cuando descuento > 0', () => {
    render(
      <TarjetaProducto
        producto={{ id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 12 }}
      />,
    );

    const precioOriginal = screen.getByText('$ 2.500');
    expect(precioOriginal.tagName).toBe('DEL');
    expect(screen.getByText('$ 2.250')).toBeInTheDocument();
    expect(screen.getByText('10% OFF')).toBeInTheDocument();
  });

  it('redondea a 2 decimales el precio con descuento cuando hay centavos', () => {
    render(
      <TarjetaProducto
        producto={{ id: 'prod-3', nombre: 'Harina de algarroba 500g', precio: 100.33, descuento: 0.15, stock: 5 }}
      />,
    );

    expect(screen.getByText('$ 100,33').tagName).toBe('DEL');
    expect(screen.getByText('$ 85,28')).toBeInTheDocument();
    expect(screen.getByText('15% OFF')).toBeInTheDocument();
  });

  it('muestra "Sin stock" cuando el stock es 0', () => {
    render(
      <TarjetaProducto
        producto={{ id: 'prod-2', nombre: 'Miel de caña 500g', precio: 1800, descuento: 0, stock: 0 }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Miel de caña 500g' })).toBeInTheDocument();
    expect(screen.getByText('$ 1.800')).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
  });
});

describe('RF2 · Catálogo público y cambio de cooperativa en URL', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra el estado de carga y luego renderiza los productos obtenidos desde la API', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        productos: [
          { id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 12 },
          { id: 'prod-2', nombre: 'Miel de caña 500g', precio: 1800, descuento: 0, stock: 0 },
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
    expect(screen.getByText('$ 2.250')).toBeInTheDocument();
    expect(screen.getByText('10% OFF')).toBeInTheDocument();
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

  it('actualiza :cooperativaId en la URL al cambiar el selector de cooperativa', async () => {
    const fetchMock = crearFetchMock();

    renderAppEnRuta('/comprador/catalogo/coop-1', usuarioComprador);

    expect(await screen.findByRole('heading', { name: 'Quinua orgánica 1kg' })).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/comprador/catalogo/coop-1');

    fireEvent.change(screen.getByLabelText('Cooperativa:'), { target: { value: 'coop-2' } });

    expect(await screen.findByRole('heading', { name: 'Papines andinos 2kg' })).toBeInTheDocument();
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/comprador/catalogo/coop-2');
    expect(fetchMock).toHaveBeenCalledWith('/productos?cooperativaId=coop-2&pagina=1');
  });

  it('muestra alerta si la cooperativa de la URL no existe en lugar de caer a otra', async () => {
    crearFetchMock();

    renderAppEnRuta('/comprador/catalogo/coop-inexistente', usuarioComprador);

    expect(await screen.findByRole('alert')).toHaveTextContent('No se encontró la cooperativa solicitada.');
    expect(screen.getByTestId('ruta-actual')).toHaveTextContent('/comprador/catalogo/coop-inexistente');
  });
});

describe('RF2 · ABM de productos (GestionProductos)', () => {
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

    fireEvent.click(screen.getByRole('button', { name: 'Aumentar stock de Quinua orgánica 1kg' }));
    expect(await screen.findByText(/Stock: 2/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/productos/prod-1',
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ stock: 2 }) }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Disminuir stock de Quinua orgánica 1kg' }));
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

    expect(
      await screen.findByRole('button', { name: 'Disminuir stock de Miel de caña 500g' }),
    ).toBeDisabled();
  });

  it('deshabilita el botón Publicar hasta que nombre, precio y stock sean válidos', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ productos: [] }),
    } as Response);

    render(
      <Provider store={crearStore()}>
        <GestionProductos usuario={usuarioCoop} />
      </Provider>,
    );

    const btnPublicar = screen.getByRole('button', { name: 'Publicar' });
    const inputNombre = screen.getByLabelText('Nombre');
    const inputPrecio = screen.getByLabelText('Precio ($)');
    const inputStock = screen.getByLabelText('Stock');

    expect(btnPublicar).toBeDisabled();

    fireEvent.change(inputNombre, { target: { value: 'A' } });
    fireEvent.change(inputPrecio, { target: { value: '2150' } });
    fireEvent.change(inputStock, { target: { value: '10' } });
    expect(btnPublicar).toBeDisabled();

    fireEvent.change(inputNombre, { target: { value: 'Dulce de cayote 450g' } });
    fireEvent.change(inputPrecio, { target: { value: '0' } });
    expect(btnPublicar).toBeDisabled();

    fireEvent.change(inputPrecio, { target: { value: '2150' } });
    fireEvent.change(inputStock, { target: { value: '-1' } });
    expect(btnPublicar).toBeDisabled();

    fireEvent.change(inputStock, { target: { value: '1.5' } });
    expect(btnPublicar).toBeDisabled();

    fireEvent.change(inputStock, { target: { value: '0' } });
    expect(btnPublicar).toBeEnabled();

    fireEvent.change(inputStock, { target: { value: '10' } });
    expect(btnPublicar).toBeEnabled();
  });
});
