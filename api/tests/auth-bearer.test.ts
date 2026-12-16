import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearAppConSqlite } from '../src/app.js';
import { crearBaseDatos } from '../src/db/sqlite.js';

describe('Autenticación Bearer en rutas protegidas', () => {
  it('rechaza cabeceras de identidad sin token para consultar ventas', async () => {
    const db = crearBaseDatos(':memory:', true);
    try {
      const res = await request(crearAppConSqlite(db))
        .get('/ventas')
        .set('x-usuario-rol', 'cooperativa')
        .set('x-usuario-email', 'intruso@example.com')
        .set('x-cooperativa-id', 'coop-1');

      expect(res.status).toBe(401);
      expect(res.body.error.codigo).toBe('NO_AUTENTICADO');
    } finally {
      db.close();
    }
  });
});
