import { SignJWT } from 'jose';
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

function segundosActuales(): number {
  return Math.floor(Date.now() / 1000);
}

async function tokenConDatos(datos: Record<string, unknown>, algoritmo = 'HS256'): Promise<string> {
  return new SignJWT(datos)
    .setProtectedHeader({ alg: algoritmo, typ: 'JWT' })
    .sign(new TextEncoder().encode(secretoPruebas));
}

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

  it('rechaza un payload alterado conservando la firma original', async () => {
    const token = await firmarToken(comprador);
    const [cabecera, , firma] = token.split('.');
    const datosAlterados = Buffer.from(JSON.stringify({
      ...cooperativa, iat: segundosActuales(), exp: segundosActuales() + 3600,
    })).toString('base64url');
    await expect(verificarToken(`${cabecera}.${datosAlterados}.${firma}`)).rejects.toMatchObject({
      status: 401, codigo: 'TOKEN_INVALIDO',
    });
  });

  it('rechaza una firma generada con otro secreto', async () => {
    const token = await firmarToken(comprador);
    vi.stubEnv('AUTH_SECRET', 'b'.repeat(64));
    await expect(verificarToken(token)).rejects.toMatchObject({ codigo: 'TOKEN_INVALIDO' });
  });

  it.each(['', 'invalido', 'a.b.c', 'a.b.c.d'])('rechaza el formato inválido %j', async (token) => {
    await expect(verificarToken(token)).rejects.toMatchObject({ status: 401, codigo: 'TOKEN_INVALIDO' });
  });

  it('rechaza tokens sin firma con alg none', async () => {
    const cabecera = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const datos = Buffer.from(JSON.stringify({
      ...comprador, iat: segundosActuales(), exp: segundosActuales() + 3600,
    })).toString('base64url');
    await expect(verificarToken(`${cabecera}.${datos}.`)).rejects.toMatchObject({ codigo: 'TOKEN_INVALIDO' });
  });

  it('rechaza algoritmos distintos de HS256 aunque la firma sea válida', async () => {
    const token = await tokenConDatos({
      ...comprador, iat: segundosActuales(), exp: segundosActuales() + 3600,
    }, 'HS384');
    await expect(verificarToken(token)).rejects.toMatchObject({ codigo: 'TOKEN_INVALIDO' });
  });

  it.each([
    { rol: 'admin' },
    { email: 'invalido' },
    { nombre: '' },
    { cooperativaId: 42 },
    { rol: 'cooperativa' },
    { rol: 'cooperativa', cooperativaId: '' },
    { exp: undefined },
    { iat: undefined },
    { exp: 'mañana' },
    { iat: -1 },
    { iat: 1.5 },
    { exp: 2_000_000_000.5 },
  ])('rechaza datos o fechas inválidos: %j', async (cambios) => {
    const token = await tokenConDatos({
      ...comprador, iat: segundosActuales(), exp: segundosActuales() + 3600, ...cambios,
    });
    await expect(verificarToken(token)).rejects.toMatchObject({ status: 401, codigo: 'TOKEN_INVALIDO' });
  });

  it('rechaza una fecha de emisión futura', async () => {
    const token = await tokenConDatos({
      ...comprador, iat: segundosActuales() + 60, exp: segundosActuales() + 3600,
    });
    await expect(verificarToken(token)).rejects.toMatchObject({ codigo: 'TOKEN_INVALIDO' });
  });

  it.each([undefined, '', '   '])('rechaza la configuración ausente o vacía %j', async (secreto) => {
    vi.stubEnv('AUTH_SECRET', secreto);
    await expect(firmarToken(comprador)).rejects.toMatchObject({ status: 500, codigo: 'AUTH_SECRET_NO_CONFIGURADO' });
    await expect(verificarToken('token')).rejects.toMatchObject({ status: 500, codigo: 'AUTH_SECRET_NO_CONFIGURADO' });
  });

  it('rechaza secretos de menos de 32 bytes', async () => {
    vi.stubEnv('AUTH_SECRET', 'a'.repeat(31));
    await expect(firmarToken(comprador)).rejects.toMatchObject({ status: 500, codigo: 'AUTH_SECRET_INVALIDO' });
    await expect(verificarToken('token')).rejects.toMatchObject({ status: 500, codigo: 'AUTH_SECRET_INVALIDO' });
  });

  it('admite un secreto de exactamente 32 bytes', async () => {
    vi.stubEnv('AUTH_SECRET', 'a'.repeat(32));
    await expect(verificarToken(await firmarToken(comprador))).resolves.toEqual(comprador);
  });

  it.each([0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER])('rechaza la duración inválida %s', async (duracion) => {
    await expect(firmarToken(comprador, duracion)).rejects.toMatchObject({ status: 400, codigo: 'DURACION_INVALIDA' });
  });

  it('rechaza datos inválidos antes de firmarlos', async () => {
    await expect(firmarToken({ ...comprador, email: '' })).rejects.toMatchObject({
      status: 400, codigo: 'USUARIO_INVALIDO',
    });
  });
});
