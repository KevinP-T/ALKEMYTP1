import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type {
  CatalogoState,
  ProductoCatalogo,
  ProductosApiResponse,
} from './catalogo.types.js';

export interface CargarCatalogoArgs {
  cooperativaId: string;
  pagina?: number;
  apiBaseUrl?: string;
}

interface ErrorApiBody {
  error?: {
    mensaje?: string;
  };
}

const initialState: CatalogoState = {
  items: [],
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
      const errorBody = (await response.json().catch(() => ({}))) as ErrorApiBody;
      return rejectWithValue(
        errorBody.error?.mensaje ?? `No se pudo cargar el catálogo (HTTP ${response.status}).`,
      );
    }

    const data = (await response.json()) as ProductosApiResponse;
    return data.productos;
  } catch {
    return rejectWithValue('Error de conexión al consultar el catálogo.');
  }
});

/**
 * Slice de Redux Toolkit para el catálogo de productos (`carga`, `éxito` y `error`).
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
      });
  },
});

export default catalogoSlice.reducer;
