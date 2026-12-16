import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { crearAppConSqlite } from '../src/app.js';
import { verificarToken } from '../src/auth/token.js';
import { crearBaseDatos } from '../src/db/sqlite.js';

describe('RF1 · Inicio de sesión por rol y listado de cooperativas', () => {
  beforeEach(() => {
    // Secreto ficticio exclusivo de pruebas.
    vi.stubEnv('AUTH_SECRET', 'a'.repeat(32));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('lista las cooperativas activas disponibles', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const res = await request(app).get('/cooperativas');

    expect(res.status).toBe(200);
    expect(res.body.cooperativas.length).toBeGreaterThanOrEqual(2);
  });

  it('autentica una cooperativa activa por email', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const res = await request(app)
      .post('/auth/login')
      .send({ rol: 'cooperativa', email: 'quebrada@feria.local' });

    expect(res.status).toBe(200);
    expect(res.body.usuario).toEqual({
      rol: 'cooperativa',
      email: 'quebrada@feria.local',
      nombre: 'Manos de la Quebrada',
      cooperativaId: 'coop-1',
    });
    const token: unknown = res.body.token;
    if (typeof token !== 'string') throw new Error('El login debe devolver un token JWT.');
    await expect(verificarToken(token)).resolves.toEqual(res.body.usuario);
  });

  it('autentica un comprador con email y nombre', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const res = await request(app)
      .post('/auth/login')
      .send({ rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe' });

    expect(res.status).toBe(200);
    expect(res.body.usuario).toEqual({
      rol: 'comprador',
      email: 'ana@example.com',
      nombre: 'Ana Quispe',
    });
    const token: unknown = res.body.token;
    if (typeof token !== 'string') throw new Error('El login debe devolver un token JWT.');
    await expect(verificarToken(token)).resolves.toEqual(res.body.usuario);
  });

  it('emite un token con la identidad de una cooperativa consultada por id', async () => {
    const db = crearBaseDatos(':memory:', true);
    try {
      const res = await request(crearAppConSqlite(db))
        .post('/auth/login')
        .send({ rol: 'cooperativa', cooperativaId: 'coop-1' });

      expect(res.status).toBe(200);
      const token: unknown = res.body.token;
      if (typeof token !== 'string') throw new Error('El login debe devolver un token JWT.');
      await expect(verificarToken(token)).resolves.toEqual({
        rol: 'cooperativa',
        email: 'quebrada@feria.local',
        nombre: 'Manos de la Quebrada',
        cooperativaId: 'coop-1',
      });
    } finally {
      db.close();
    }
  });

  it.each(['comprador', 'cooperativa'])('no inicia sesión de %s sin AUTH_SECRET', async (rol) => {
    vi.stubEnv('AUTH_SECRET', undefined);
    const db = crearBaseDatos(':memory:', true);
    try {
      const datos = rol === 'comprador'
        ? { rol, email: 'ana@example.com', nombre: 'Ana Quispe' }
        : { rol, cooperativaId: 'coop-1' };
      const res = await request(crearAppConSqlite(db)).post('/auth/login').send(datos);

      expect(res.status).toBe(500);
      expect(res.body.error.codigo).toBe('AUTH_SECRET_NO_CONFIGURADO');
      expect(res.body).not.toHaveProperty('token');
      expect(res.body).not.toHaveProperty('usuario');
    } finally {
      db.close();
    }
  });

  it.each(['comprador', 'cooperativa'])('no inicia sesión de %s con AUTH_SECRET demasiado corto', async (rol) => {
    vi.stubEnv('AUTH_SECRET', 'secreto-ficticio-corto');
    const db = crearBaseDatos(':memory:', true);
    try {
      const datos = rol === 'comprador'
        ? { rol, email: 'ana@example.com', nombre: 'Ana Quispe' }
        : { rol, cooperativaId: 'coop-1' };
      const res = await request(crearAppConSqlite(db)).post('/auth/login').send(datos);

      expect(res.status).toBe(500);
      expect(res.body.error.codigo).toBe('AUTH_SECRET_INVALIDO');
      expect(res.body).not.toHaveProperty('token');
      expect(res.body).not.toHaveProperty('usuario');
    } finally {
      db.close();
    }
  });

  it('responde 404 si la cooperativa no existe y 400 si el rol o datos son inválidos', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const noExiste = await request(app)
      .post('/auth/login')
      .send({ rol: 'cooperativa', email: 'inexistente@feria.local' });
    expect(noExiste.status).toBe(404);
    expect(noExiste.body.error.codigo).toBe('COOPERATIVA_NO_ENCONTRADA');
    expect(noExiste.body).not.toHaveProperty('token');

    const rolInvalido = await request(app)
      .post('/auth/login')
      .send({ rol: 'admin', email: 'ana@example.com' });
    expect(rolInvalido.status).toBe(400);
    expect(rolInvalido.body.error.codigo).toBe('ROL_INVALIDO');
    expect(rolInvalido.body).not.toHaveProperty('token');
  });

  it.each([
    { rol: 'comprador', email: 'invalido', nombre: 'Ana Quispe' },
    { rol: 'comprador', email: 'ana@example.com', nombre: 'A' },
    { rol: 'cooperativa' },
  ])('no entrega token con datos de login inválidos: %j', async (datos) => {
    const db = crearBaseDatos(':memory:', true);
    try {
      const res = await request(crearAppConSqlite(db)).post('/auth/login').send(datos);

      expect(res.status).toBe(400);
      expect(res.body.error.codigo).toBe('DATOS_INVALIDOS');
      expect(res.body).not.toHaveProperty('token');
    } finally {
      db.close();
    }
  });
});
