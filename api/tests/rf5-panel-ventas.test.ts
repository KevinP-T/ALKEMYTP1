import { configurarAuthPruebas, crearToken, usuariosPrueba } from './helpers/auth.js';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearAppConSqlite } from '../src/app.js';
import { crearBaseDatos } from '../src/db/sqlite.js';

configurarAuthPruebas();

describe('RF5 · Panel de ventas por producto y por mes (GET /ventas)', () => {
  it('bloquea la consulta de ventas de otra cooperativa (403)', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const res = await request(app)
      .get('/ventas?cooperativaId=coop-1')
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.cooperativa2)}`);

    expect(res.status).toBe(403);
  });

  it('agrupa ventas por producto y por mes con SQL tras confirmar un pedido', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'prod-1', cantidad: 4 }],
    });

    const ventas = await request(app)
      .get('/ventas')
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.cooperativa1)}`);

    expect(ventas.status).toBe(200);
    expect(ventas.body.totalGeneral).toBe(9000);
    expect(ventas.body.porProducto).toEqual([
      {
        productoId: 'prod-1',
        nombreProducto: 'Quinua orgánica 1kg',
        unidadesVendidas: 4,
        totalVentas: 9000,
      },
    ]);
    expect(ventas.body.porMes).toHaveLength(1);
    expect(ventas.body.porMes[0].cantidadPedidos).toBe(1);
    expect(ventas.body.porMes[0].totalVentas).toBe(9000);
  });

  it('siembra catálogo ampliado, pedidos históricos y métricas por mes cuando seedDemo está activo', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true, true));

    const coops = await request(app).get('/cooperativas');
    expect(coops.status).toBe(200);
    expect(coops.body.cooperativas).toHaveLength(5);

    const catalogoValles = await request(app).get('/productos?cooperativaId=coop-3');
    expect(catalogoValles.status).toBe(200);
    expect(catalogoValles.body.productos.length).toBeGreaterThanOrEqual(5);

    const pedidosAna = await request(app)
      .get('/pedidos')
      .set('x-usuario-rol', 'comprador')
      .set('x-usuario-email', 'ana@example.com');
    expect(pedidosAna.status).toBe(200);
    expect(pedidosAna.body.pedidos.length).toBeGreaterThanOrEqual(5);

    const ventasCoop1 = await request(app)
      .get('/ventas')
      .set('x-usuario-rol', 'cooperativa')
      .set('x-cooperativa-id', 'coop-1');
    expect(ventasCoop1.status).toBe(200);
    expect(ventasCoop1.body.totalGeneral).toBeGreaterThan(0);
    expect(ventasCoop1.body.porMes.length).toBeGreaterThanOrEqual(4);
    expect(ventasCoop1.body.porProducto.length).toBeGreaterThanOrEqual(5);
  });
});
