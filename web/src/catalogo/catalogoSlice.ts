import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { crearHeadersAuth, leerMensajeError, type UsuarioSesion } from '../api/client.js';
import type {
  CatalogoState,
  CooperativaInfo,
  ProductoCatalogo,
  ProductoGestion,
  ProductosApiResponse,
} from './catalogo.types.js';

export interface CargarCatalogoArgs {
  cooperativaId: string;
  pagina?: number;
  apiBaseUrl?: string;
}

const initialState: CatalogoState = {
  items: [],
  gestionItems: [],
  cooperativas: [],
  cooperativasEstado: 'idle',
  cooperativasError: null,
  estado: 'idle',
  error: null,
};

/**
 * Thunk asincrónico que obtiene el catálogo paginado de una cooperativa desde `GET /productos`.
 */
export const cargarCatalogo = createAsyncThunk<
  ProductoCatalogo[],
  CargarCatalogoArgs,
  { rejectValue: string }
>('catalogo/cargarCatalogo', async ({ cooperativaId, pagina = 1, apiBaseUrl = '' }, { rejectWithValue }) => {
  const params = new URLSearchParams({
    cooperativaId,
    pagina: String(pagina),
  });

  try {
    const response = await fetch(`${apiBaseUrl}/productos?${params.toString()}`);

    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudo cargar el catálogo'));
    }

    const data = (await response.json()) as ProductosApiResponse;
    return data.productos;
  } catch {
    return rejectWithValue('Error de conexión al consultar el catálogo.');
  }
});

export const cargarCooperativas = createAsyncThunk<
  CooperativaInfo[],
  void,
  { rejectValue: string }
>('catalogo/cargarCooperativas', async (_, { rejectWithValue }) => {
  try {
    const response = await fetch('/cooperativas');
    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudieron cargar las cooperativas'));
    }
    const data = (await response.json()) as { cooperativas: CooperativaInfo[] };
    return data.cooperativas;
  } catch {
    return rejectWithValue('Error de conexión al cargar cooperativas.');
  }
});

export const cargarProductosGestion = createAsyncThunk<
  ProductoGestion[],
  UsuarioSesion,
  { rejectValue: string }
>('catalogo/cargarProductosGestion', async (usuario, { rejectWithValue }) => {
  try {
    const response = await fetch('/productos/gestion', {
      headers: crearHeadersAuth(usuario),
    });
    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudieron cargar tus productos'));
    }
    const data = (await response.json()) as { productos: ProductoGestion[] };
    return data.productos;
  } catch {
    return rejectWithValue('Error de conexión al cargar tus productos.');
  }
});

export const crearProducto = createAsyncThunk<
  ProductoGestion,
  {
    usuario: UsuarioSesion;
    nombre: string;
    precio: number;
    stock: number;
    descuento?: number;
  },
  { rejectValue: string }
>('catalogo/crearProducto', async ({ usuario, ...body }, { rejectWithValue }) => {
  try {
    const response = await fetch('/productos', {
      method: 'POST',
      headers: crearHeadersAuth(usuario),
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudo crear el producto'));
    }
    return (await response.json()) as ProductoGestion;
  } catch {
    return rejectWithValue('Error de conexión al crear el producto.');
  }
});

export const actualizarProducto = createAsyncThunk<
  ProductoGestion,
  {
    usuario: UsuarioSesion;
    id: string;
    precio?: number;
    stock?: number;
    nombre?: string;
  },
  { rejectValue: string }
>('catalogo/actualizarProducto', async ({ usuario, id, ...cambios }, { rejectWithValue }) => {
  try {
    const response = await fetch(`/productos/${id}`, {
      method: 'PATCH',
      headers: crearHeadersAuth(usuario),
      body: JSON.stringify(cambios),
    });
    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudo actualizar el producto'));
    }
    return (await response.json()) as ProductoGestion;
  } catch {
    return rejectWithValue('Error de conexión al actualizar el producto.');
  }
});

export const eliminarProducto = createAsyncThunk<
  string,
  { usuario: UsuarioSesion; id: string },
  { rejectValue: string }
>('catalogo/eliminarProducto', async ({ usuario, id }, { rejectWithValue }) => {
  try {
    const response = await fetch(`/productos/${id}`, {
      method: 'DELETE',
      headers: crearHeadersAuth(usuario),
    });
    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudo eliminar el producto'));
    }
    return id;
  } catch {
    return rejectWithValue('Error de conexión al eliminar el producto.');
  }
});

/**
 * Slice de Redux Toolkit para catálogo público, cooperativas y ABM de productos.
 */
const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarCatalogo.pending, (state) => {
        state.estado = 'loading';
        state.error = null;
      })
      .addCase(cargarCatalogo.fulfilled, (state, action) => {
        state.estado = 'succeeded';
        state.items = action.payload;
      })
      .addCase(cargarCatalogo.rejected, (state, action) => {
        state.estado = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Error inesperado al cargar el catálogo.';
      })
      .addCase(cargarCooperativas.pending, (state) => {
        state.cooperativasEstado = 'loading';
        state.cooperativasError = null;
      })
      .addCase(cargarCooperativas.fulfilled, (state, action) => {
        state.cooperativasEstado = 'succeeded';
        state.cooperativas = action.payload;
      })
      .addCase(cargarCooperativas.rejected, (state, action) => {
        state.cooperativasEstado = 'failed';
        state.cooperativasError = action.payload ?? action.error.message ?? null;
      })
      .addCase(cargarProductosGestion.fulfilled, (state, action) => {
        state.gestionItems = action.payload;
        state.error = null;
      })
      .addCase(crearProducto.fulfilled, (state, action) => {
        state.gestionItems.push(action.payload);
        state.error = null;
      })
      .addCase(crearProducto.rejected, (state, action) => {
        state.error = action.payload ?? 'No se pudo crear el producto.';
      })
      .addCase(actualizarProducto.fulfilled, (state, action) => {
        const idx = state.gestionItems.findIndex((p) => p.id === action.payload.id);
        if (idx >= 0) {
          state.gestionItems[idx] = action.payload;
        }
        state.error = null;
      })
      .addCase(actualizarProducto.rejected, (state, action) => {
        state.error = action.payload ?? 'No se pudo actualizar el producto.';
      })
      .addCase(eliminarProducto.fulfilled, (state, action) => {
        state.gestionItems = state.gestionItems.filter((p) => p.id !== action.payload);
        state.error = null;
      });
  },
});

export default catalogoSlice.reducer;
