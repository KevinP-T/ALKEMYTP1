import { afterEach, expect, it, vi } from 'vitest';
import type { UsuarioSesion } from '../src/api/client.js';
import {
  actualizarProducto, cargarProductosGestion, crearProducto, eliminarProducto,
} from '../src/catalogo/catalogoSlice.js';
import { cambiarEstadoPedido, cargarPedidos, cargarVentas } from '../src/pedidos/pedidosSlice.js';
import { crearStore } from '../src/store/store.js';

afterEach(() => vi.restoreAllMocks());

const usuario: UsuarioSesion = {
  rol: 'cooperativa', email: 'coop@example.com', nombre: 'Cooperativa',
  cooperativaId: 'coop-1', token: 'jwt-ficticio',
};

const casos = [
  { ruta: '/productos/gestion', accion: cargarProductosGestion(usuario) },
  { ruta: '/productos', accion: crearProducto({ usuario, nombre: 'Quinua', precio: 10, stock: 2 }) },
  { ruta: '/productos/prod-1', accion: actualizarProducto({ usuario, id: 'prod-1', stock: 3 }) },
  { ruta: '/productos/prod-1', accion: eliminarProducto({ usuario, id: 'prod-1' }) },
  { ruta: '/pedidos', accion: cargarPedidos(usuario) },
  { ruta: '/pedidos/ped-1/estado', accion: cambiarEstadoPedido({ usuario, pedidoId: 'ped-1', estado: 'preparado' }) },
  { ruta: '/ventas', accion: cargarVentas(usuario) },
];

it.each(casos)('envía Bearer sin cabeceras de identidad a $ruta (caso %#)', async ({ ruta, accion }) => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(
    JSON.stringify({ productos: [], pedidos: [], id: 'prod-1' }),
    { status: 200 },
  ));
  const store = crearStore();

  // Los thunks tienen distintos resultados, pero comparten el contrato de despacho.
  await accion(store.dispatch, store.getState, undefined);

  expect(fetchMock).toHaveBeenCalledWith(ruta, expect.objectContaining({
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer jwt-ficticio',
    },
  }));
});
