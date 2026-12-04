import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../auth/authSlice.js';
import carritoReducer from '../carrito/carritoSlice.js';
import catalogoReducer from '../catalogo/catalogoSlice.js';
import pedidosReducer from '../pedidos/pedidosSlice.js';

/**
 * Crea una instancia del store de Redux (útil tanto en la app como en tests aislados).
 */
export function crearStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      catalogo: catalogoReducer,
      carrito: carritoReducer,
      pedidos: pedidosReducer,
    },
  });
}

export const store = crearStore();

export type AppStore = ReturnType<typeof crearStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
