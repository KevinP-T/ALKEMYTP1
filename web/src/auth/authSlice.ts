import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { leerMensajeError, type RolUsuario, type UsuarioSesion } from '../api/client.js';

export interface LoginPayload {
  rol: RolUsuario;
  email: string;
  nombre?: string;
}

export interface AuthState {
  usuario: UsuarioSesion | null;
  cargando: boolean;
  error: string | null;
}

const initialState: AuthState = {
  usuario: null,
  cargando: false,
  error: null,
};

/**
 * Autentica al usuario como cooperativa o comprador (`POST /auth/login`).
 */
export const iniciarSesion = createAsyncThunk<
  UsuarioSesion,
  LoginPayload,
  { rejectValue: string }
>('auth/iniciarSesion', async (payload, { rejectWithValue }) => {
  try {
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return rejectWithValue(await leerMensajeError(response, 'No se pudo iniciar sesión'));
    }

    const data = (await response.json()) as {
      usuario: Omit<UsuarioSesion, 'token'>;
      token: string;
    };
    return { ...data.usuario, token: data.token };
  } catch {
    return rejectWithValue('Error de conexión al iniciar sesión.');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    cerrarSesion(state) {
      state.usuario = null;
      state.error = null;
      state.cargando = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(iniciarSesion.pending, (state) => {
        state.cargando = true;
        state.error = null;
      })
      .addCase(iniciarSesion.fulfilled, (state, action) => {
        state.cargando = false;
        state.usuario = action.payload;
      })
      .addCase(iniciarSesion.rejected, (state, action) => {
        state.cargando = false;
        state.error = action.payload ?? 'No se pudo iniciar sesión.';
      });
  },
});

export const { cerrarSesion } = authSlice.actions;
export default authSlice.reducer;
