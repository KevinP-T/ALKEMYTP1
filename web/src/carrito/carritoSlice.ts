import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { leerMensajeError } from '../api/client.js';
import type { ProductoCatalogo } from '../catalogo/catalogo.types.js';

export interface ItemEnCarrito {
  productoId: string;
  nombre: string;
  precio: number;
  descuento: number;
  stockDisponible: number;
  cantidad: number;
}

export interface ConfirmarPedidoArgs {
  cooperativaId: string;
  compradorNombre: string;
  compradorEmail: string;
  items: readonly ItemEnCarrito[];
}

export interface CarritoState {
  cooperativaId: string | null;
  items: ItemEnCarrito[];
  enviando: boolean;
  error: string | null;
  ultimoPedidoId: string | null;
}

const initialState: CarritoState = {
  cooperativaId: null,
  items: [],
  enviando: false,
  error: null,
  ultimoPedidoId: null,
};

/**
 * Confirma el pedido enviando los ítems seleccionados al backend (`POST /pedidos`).
 */
export const confirmarPedido = createAsyncThunk<
  { id: string },
  ConfirmarPedidoArgs,
  { rejectValue: string }
>('carrito/confirmarPedido', async (args, { rejectWithValue }) => {
  try {
    const response = await fetch('/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cooperativaId: args.cooperativaId,
        compradorNombre: args.compradorNombre,
        compradorEmail: args.compradorEmail,
        items: args.items.map((i) => ({
          productoId: i.productoId,
          cantidad: i.cantidad,
        })),
      }),
    });

    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudo confirmar el pedido'));
    }

    const data = (await response.json()) as { id: string };
    return data;
  } catch {
    return rejectWithValue('Error de conexión al confirmar el pedido.');
  }
});

const carritoSlice = createSlice({
  name: 'carrito',
  initialState,
  reducers: {
    agregarProductoAlCarrito(
      state,
      action: PayloadAction<{ cooperativaId: string; producto: ProductoCatalogo }>,
    ) {
      const { cooperativaId, producto } = action.payload;
      if (producto.stock <= 0) {
        if (state.cooperativaId === cooperativaId) {
          state.items = state.items.filter((i) => i.productoId !== producto.id);
        }
        return;
      }

      if (state.cooperativaId && state.cooperativaId !== cooperativaId) {
        state.items = [];
      }
      state.cooperativaId = cooperativaId;
      state.ultimoPedidoId = null;
      state.error = null;

      const existente = state.items.find((i) => i.productoId === producto.id);
      if (existente) {
        existente.nombre = producto.nombre;
        existente.precio = producto.precio;
        existente.descuento = producto.descuento;
        existente.stockDisponible = producto.stock;
        existente.cantidad = Math.min(existente.cantidad + 1, producto.stock);
      } else {
        state.items.push({
          productoId: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          descuento: producto.descuento,
          stockDisponible: producto.stock,
          cantidad: 1,
        });
      }
    },
    actualizarCantidadCarrito(
      state,
      action: PayloadAction<{ productoId: string; cantidad: number }>,
    ) {
      const { productoId, cantidad } = action.payload;
      if (cantidad <= 0) {
        state.items = state.items.filter((i) => i.productoId !== productoId);
        return;
      }
      const item = state.items.find((i) => i.productoId === productoId);
      if (item) {
        item.cantidad = Math.min(cantidad, item.stockDisponible);
      }
    },
    vaciarCarrito(state) {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(confirmarPedido.pending, (state) => {
        state.enviando = true;
        state.error = null;
        state.ultimoPedidoId = null;
      })
      .addCase(confirmarPedido.fulfilled, (state, action) => {
        state.enviando = false;
        state.items = [];
        state.ultimoPedidoId = action.payload.id;
      })
      .addCase(confirmarPedido.rejected, (state, action) => {
        state.enviando = false;
        state.error = action.payload ?? 'No se pudo confirmar el pedido.';
      });
  },
});

export const { agregarProductoAlCarrito, actualizarCantidadCarrito, vaciarCarrito } =
  carritoSlice.actions;
export default carritoSlice.reducer;
