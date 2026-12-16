import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { firmarToken, verificarToken } from '../src/auth/token.js';
import type { UsuarioSesion } from '../src/types/auth.types.js';

// Valores ficticios exclusivos de pruebas; no usar como secretos reales.
const secretoPruebas = 'a'.repeat(64);
const comprador: UsuarioSesion = {
  rol: 'comprador',
  email: 'ana@example.com',
  nombre: 'Ana Quispe',
};
const cooperativa: UsuarioSesion = {
  rol: 'cooperativa',
  email: 'quebrada@feria.local',
  nombre: 'Manos de la Quebrada',
  cooperativaId: 'coop-1',
};

describe('Módulo de tokens JWT', () => {
  beforeEach(() => {
    vi.stubEnv('AUTH_SECRET', secretoPruebas);
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2030-01-01T00:00:00Z'));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it.each([comprador, cooperativa])('recupera la identidad de $rol sin exponer claims JWT', async (usuario) => {
    const token = await firmarToken(usuario);
    await expect(verificarToken(token)).resolves.toEqual(usuario);
  });

});
