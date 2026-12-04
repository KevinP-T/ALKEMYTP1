import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { crearHeadersAuth, leerMensajeError, type UsuarioSesion } from '../api/client.js';

export type EstadoPedido = 'recibido' | 'preparado' | 'entregado';

export interface PedidoResumen {
  id: string;
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  items: {
    productoId: string;
    nombreProducto: string;
    cantidad: number;
    precioUnitario: number;
    descuento: number;
    subtotal: number;
  }[];
  total: number;
  estado: EstadoPedido;
  creadoEn: string;
  actualizadoEn: string;
}

export interface ResumenVentas {
  cooperativaId: string;
  porProducto: {
    productoId: string;
    nombreProducto: string;
    unidadesVendidas: number;
    totalVentas: number;
  }[];
  porMes: {
    mes: string;
    cantidadPedidos: number;
    totalVentas: number;
  }[];
  totalGeneral: number;
}

export interface PedidosState {
  lista: PedidoResumen[];
  ventas: ResumenVentas | null;
  cargando: boolean;
  error: string | null;
}

const initialState: PedidosState = {
  lista: [],
  ventas: null,
  cargando: false,
  error: null,
};

export const cargarPedidos = createAsyncThunk<
  PedidoResumen[],
  UsuarioSesion,
  { rejectValue: string }
>('pedidos/cargarPedidos', async (usuario, { rejectWithValue }) => {
  try {
    const response = await fetch('/pedidos', {
      headers: crearHeadersAuth(usuario),
    });
    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudieron cargar los pedidos'));
    }
    const data = (await response.json()) as { pedidos: PedidoResumen[] };
    return data.pedidos;
  } catch {
    return rejectWithValue('Error de conexión al consultar pedidos.');
  }
});

export const cambiarEstadoPedido = createAsyncThunk<
  PedidoResumen,
  { usuario: UsuarioSesion; pedidoId: string; estado: EstadoPedido },
  { rejectValue: string }
>('pedidos/cambiarEstadoPedido', async ({ usuario, pedidoId, estado }, { rejectWithValue }) => {
  try {
    const response = await fetch(`/pedidos/${pedidoId}/estado`, {
      method: 'PATCH',
      headers: crearHeadersAuth(usuario),
      body: JSON.stringify({ estado }),
    });
    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudo cambiar el estado'));
    }
    return (await response.json()) as PedidoResumen;
  } catch {
    return rejectWithValue('Error de conexión al actualizar el pedido.');
  }
});

export const cargarVentas = createAsyncThunk<
  ResumenVentas,
  UsuarioSesion,
  { rejectValue: string }
>('pedidos/cargarVentas', async (usuario, { rejectWithValue }) => {
  try {
    const response = await fetch('/ventas', {
      headers: crearHeadersAuth(usuario),
    });
    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudo cargar el panel de ventas'));
    }
    return (await response.json()) as ResumenVentas;
  } catch {
    return rejectWithValue('Error de conexión al cargar ventas.');
  }
});

const pedidosSlice = createSlice({
  name: 'pedidos',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarPedidos.pending, (state) => {
        state.cargando = true;
        state.error = null;
      })
      .addCase(cargarPedidos.fulfilled, (state, action) => {
        state.cargando = false;
        state.lista = action.payload;
      })
      .addCase(cargarPedidos.rejected, (state, action) => {
        state.cargando = false;
        state.error = action.payload ?? 'Error al cargar pedidos.';
      })
      .addCase(cambiarEstadoPedido.fulfilled, (state, action) => {
        const idx = state.lista.findIndex((p) => p.id === action.payload.id);
        if (idx >= 0) {
          state.lista[idx] = action.payload;
        }
      })
      .addCase(cambiarEstadoPedido.rejected, (state, action) => {
        state.error = action.payload ?? 'No se pudo cambiar el estado del pedido.';
      })
      .addCase(cargarVentas.fulfilled, (state, action) => {
        state.ventas = action.payload;
      })
      .addCase(cargarVentas.rejected, (state, action) => {
        state.error = action.payload ?? 'No se pudieron cargar las ventas.';
      });
  },
});

export default pedidosSlice.reducer;
