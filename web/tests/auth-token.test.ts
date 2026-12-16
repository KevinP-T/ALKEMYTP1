import { afterEach, describe, expect, it, vi } from 'vitest';
import { cerrarSesion, iniciarSesion } from '../src/auth/authSlice.js';
import { crearStore } from '../src/store/store.js';

afterEach(() => vi.restoreAllMocks());

describe('Sesión JWT', () => {
  it('elimina el usuario y su token al cerrar sesión', () => {
    const store = crearStore();
    const usuario = {
      rol: 'comprador' as const, email: 'ana@example.com', nombre: 'Ana', token: 'jwt-ficticio',
    };
    store.dispatch(iniciarSesion.fulfilled(usuario, 'login', usuario));

    store.dispatch(cerrarSesion());

    expect(store.getState().auth.usuario).toBeNull();
  });

  it('conserva en Redux el token emitido junto al usuario', async () => {
    const usuario = { rol: 'comprador' as const, email: 'ana@example.com', nombre: 'Ana' };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(
      JSON.stringify({ usuario, token: 'jwt-ficticio' }),
      { status: 200 },
    ));
    const store = crearStore();

    await store.dispatch(iniciarSesion(usuario)).unwrap();

    expect(store.getState().auth.usuario).toEqual({ ...usuario, token: 'jwt-ficticio' });
    expect(fetchMock).toHaveBeenCalledWith('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(usuario),
    });
  });
});
