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

  it('vence exactamente una hora después de su emisión por defecto', async () => {
    const token = await firmarToken(comprador);
    vi.setSystemTime(Date.now() + 3_599_000);
    await expect(verificarToken(token)).resolves.toEqual(comprador);
    vi.setSystemTime(Date.now() + 1_000);
    await expect(verificarToken(token)).rejects.toMatchObject({ status: 401, codigo: 'TOKEN_EXPIRADO' });
  });

  it('respeta una duración personalizada', async () => {
    const token = await firmarToken(comprador, 30);
    vi.setSystemTime(Date.now() + 30_000);
    await expect(verificarToken(token)).rejects.toMatchObject({ codigo: 'TOKEN_EXPIRADO' });
  });

});
