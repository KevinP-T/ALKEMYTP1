import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { crearApp, crearAppConSqlite } from '../src/app.js';
import { crearBaseDatos } from '../src/db/sqlite.js';
import { crearPgMock } from '../src/repositories/productos.repository.js';
import type { DbClient } from '../src/types/productos.types.js';

describe('RF2 · Catálogo público (GET /productos)', () => {
  it('devuelve los productos de la cooperativa usando SQL parametrizado y paginando de a 20', async () => {
    const pgMock = crearPgMock();
    const querySpy = vi.spyOn(pgMock, 'query');
    const app = crearApp(pgMock);

    const res = await request(app).get('/productos?cooperativaId=coop-1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      productos: [
        { id: 'prod-1', nombre: 'Quinua orgánica 1kg', precio: 2500, descuento: 0.1, stock: 12 },
        { id: 'prod-2', nombre: 'Miel de caña 500g', precio: 1800, descuento: 0, stock: 0 },
      ],
      pagina: 1,
      porPagina: 20,
    });

    expect(querySpy).toHaveBeenCalledTimes(1);
    const [sql, params] = querySpy.mock.calls[0]!;
    expect(sql).toContain('SELECT id, nombre, precio, descuento, stock');
    expect(sql).toContain('$1');
    expect(sql).toContain('$2');
    expect(sql).toContain('$3');
    expect(sql).not.toContain('coop-1');
    expect(params).toEqual(['coop-1', 20, 0]);
  });

  it('calcula el offset correcto cuando se solicita ?pagina=2', async () => {
    const pgMock = crearPgMock();
    const querySpy = vi.spyOn(pgMock, 'query');
    const app = crearApp(pgMock);

    const res = await request(app).get('/productos?cooperativaId=coop-1&pagina=2');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      productos: [],
      pagina: 2,
      porPagina: 20,
    });
    expect(querySpy.mock.calls[0]?.[1]).toEqual(['coop-1', 20, 20]);
  });

  it('responde 400 con { error } cuando falta cooperativaId', async () => {
    const app = crearApp(crearPgMock());

    const res = await request(app).get('/productos');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: {
        codigo: 'COOPERATIVA_ID_REQUERIDO',
        mensaje: 'El parámetro cooperativaId es obligatorio.',
      },
    });
  });

  it('responde 400 con { error } cuando pagina es inválida (0 o no numérica)', async () => {
    const app = crearApp(crearPgMock());

    const resCero = await request(app).get('/productos?cooperativaId=coop-1&pagina=0');
    expect(resCero.status).toBe(400);
    expect(resCero.body.error.codigo).toBe('PAGINA_INVALIDA');

    const resTexto = await request(app).get('/productos?cooperativaId=coop-1&pagina=abc');
    expect(resTexto.status).toBe(400);
    expect(resTexto.body.error.codigo).toBe('PAGINA_INVALIDA');
  });

  it('responde 500 sin exponer detalles internos si falla la consulta SQL', async () => {
    const dbConFalla: DbClient = {
      async query() {
        throw new Error('password authentication failed for user postgres');
      },
    };
    const app = crearApp(dbConFalla);

    const res = await request(app).get('/productos?cooperativaId=coop-1');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: {
        codigo: 'ERROR_INTERNO',
        mensaje: 'Ocurrió un error interno al procesar la solicitud.',
      },
    });
    expect(JSON.stringify(res.body)).not.toContain('postgres');
  });
});

describe('RF2 · ABM autenticado de productos por cooperativa', () => {
  it('rechaza crear productos sin autenticación (401)', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const res = await request(app)
      .post('/productos')
      .send({ nombre: 'Charqui 250g', precio: 4200, stock: 5 });

    expect(res.status).toBe(401);
  });

  it('permite crear, actualizar, listar y dar de baja lógica un producto propio e impide editar ajenos (403)', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const creado = await request(app)
      .post('/productos')
      .set('x-usuario-rol', 'cooperativa')
      .set('x-usuario-email', 'quebrada@feria.local')
      .set('x-cooperativa-id', 'coop-1')
      .send({ nombre: 'Charqui 250g', precio: 4200, stock: 5, descuento: 0.1 });
    expect(creado.status).toBe(201);
    const idNuevo = creado.body.id as string;

    const otraCoop = await request(app)
      .patch(`/productos/${idNuevo}`)
      .set('x-usuario-rol', 'cooperativa')
      .set('x-usuario-email', 'puna@feria.local')
      .set('x-cooperativa-id', 'coop-2')
      .send({ stock: 99 });
    expect(otraCoop.status).toBe(403);

    const actualizado = await request(app)
      .patch(`/productos/${idNuevo}`)
      .set('x-usuario-rol', 'cooperativa')
      .set('x-usuario-email', 'quebrada@feria.local')
      .set('x-cooperativa-id', 'coop-1')
      .send({ stock: 10, precio: 4500 });
    expect(actualizado.status).toBe(200);
    expect(actualizado.body.stock).toBe(10);
    expect(actualizado.body.precio).toBe(4500);

    const catalogo = await request(app).get('/productos?cooperativaId=coop-1');
    expect(catalogo.status).toBe(200);
    expect(catalogo.body.productos.find((p: { id: string }) => p.id === idNuevo)).toMatchObject({
      id: idNuevo,
      descuento: 0.1,
    });
    expect(catalogo.body.productos.find((p: { id: string }) => p.id === 'prod-1')).toEqual({
      id: 'prod-1',
      nombre: 'Quinua orgánica 1kg',
      precio: 2500,
      descuento: 0.1,
      stock: 12,
    });

    const eliminado = await request(app)
      .delete(`/productos/${idNuevo}`)
      .set('x-usuario-rol', 'cooperativa')
      .set('x-usuario-email', 'quebrada@feria.local')
      .set('x-cooperativa-id', 'coop-1');
    expect(eliminado.status).toBe(200);

    const catalogoTrasBaja = await request(app).get('/productos?cooperativaId=coop-1');
    expect(catalogoTrasBaja.body.productos.some((p: { id: string }) => p.id === idNuevo)).toBe(false);
  });
});
