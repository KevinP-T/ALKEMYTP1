import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearAppConSqlite } from '../src/app.js';
import { crearBaseDatos } from '../src/db/sqlite.js';

describe('Recorrido completo MVP (RF1–RF5) sobre SQLite', () => {
  it('RF1: autentica cooperativa y comprador y lista cooperativas activas', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const coops = await request(app).get('/cooperativas');
    expect(coops.status).toBe(200);
    expect(coops.body.cooperativas.length).toBeGreaterThanOrEqual(2);

    const loginCoop = await request(app)
      .post('/auth/login')
      .send({ rol: 'cooperativa', email: 'quebrada@feria.local' });
    expect(loginCoop.status).toBe(200);
    expect(loginCoop.body.usuario).toEqual({
      rol: 'cooperativa',
      email: 'quebrada@feria.local',
      nombre: 'Manos de la Quebrada',
      cooperativaId: 'coop-1',
    });

    const loginComprador = await request(app)
      .post('/auth/login')
      .send({ rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe' });
    expect(loginComprador.status).toBe(200);
    expect(loginComprador.body.usuario.rol).toBe('comprador');
  });

  it('RF2: ABM de productos restringido a la cooperativa dueña', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const sinAuth = await request(app)
      .post('/productos')
      .send({ nombre: 'Charqui 250g', precio: 4200, stock: 5 });
    expect(sinAuth.status).toBe(401);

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
    expect(catalogo.body.productos.some((p: { id: string }) => p.id === idNuevo)).toBe(true);

    const eliminado = await request(app)
      .delete(`/productos/${idNuevo}`)
      .set('x-usuario-rol', 'cooperativa')
      .set('x-usuario-email', 'quebrada@feria.local')
      .set('x-cooperativa-id', 'coop-1');
    expect(eliminado.status).toBe(200);

    const catalogoTrasBaja = await request(app).get('/productos?cooperativaId=coop-1');
    expect(catalogoTrasBaja.body.productos.some((p: { id: string }) => p.id === idNuevo)).toBe(false);
  });

  it('RF3, RF4 y RF5: pedido descuenta stock, avanza recibido -> preparado -> entregado y alimenta ventas', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    // RF3: crear pedido válido (prod-1: precio 2500, descuento 0.1, stock 12)
    const pedidoRes = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'prod-1', cantidad: 4 }],
    });
    expect(pedidoRes.status).toBe(201);
    expect(pedidoRes.body.estado).toBe('recibido');
    expect(pedidoRes.body.total).toBe(9000);
    const pedidoId = pedidoRes.body.id as string;

    // Intento superar el stock restante (quedan 8)
    const excesoRes = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Luis',
      compradorEmail: 'luis@example.com',
      items: [{ productoId: 'prod-1', cantidad: 9 }],
    });
    expect(excesoRes.status).toBe(409);

    // RF4: salto inválido recibido -> entregado devuelve 409
    const saltoInvalido = await request(app)
      .patch(`/pedidos/${pedidoId}/estado`)
      .set('x-usuario-rol', 'cooperativa')
      .set('x-cooperativa-id', 'coop-1')
      .send({ estado: 'entregado' });
    expect(saltoInvalido.status).toBe(409);

    // RF4: otra cooperativa no puede modificar pedido ajeno
    const otraCoop = await request(app)
      .patch(`/pedidos/${pedidoId}/estado`)
      .set('x-usuario-rol', 'cooperativa')
      .set('x-cooperativa-id', 'coop-2')
      .send({ estado: 'preparado' });
    expect(otraCoop.status).toBe(403);

    // RF4: transiciones válidas en orden
    const preparado = await request(app)
      .patch(`/pedidos/${pedidoId}/estado`)
      .set('x-usuario-rol', 'cooperativa')
      .set('x-cooperativa-id', 'coop-1')
      .send({ estado: 'preparado' });
    expect(preparado.status).toBe(200);
    expect(preparado.body.estado).toBe('preparado');

    const entregado = await request(app)
      .patch(`/pedidos/${pedidoId}/estado`)
      .set('x-usuario-rol', 'cooperativa')
      .set('x-cooperativa-id', 'coop-1')
      .send({ estado: 'entregado' });
    expect(entregado.status).toBe(200);
    expect(entregado.body.estado).toBe('entregado');

    // RF5: panel de ventas por producto y por mes aislado por cooperativa
    const ventasBloqueado = await request(app)
      .get('/ventas?cooperativaId=coop-1')
      .set('x-usuario-rol', 'cooperativa')
      .set('x-cooperativa-id', 'coop-2');
    expect(ventasBloqueado.status).toBe(403);

    const ventas = await request(app)
      .get('/ventas')
      .set('x-usuario-rol', 'cooperativa')
      .set('x-cooperativa-id', 'coop-1');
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
