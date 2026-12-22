import { configurarAuthPruebas, crearToken, usuariosPrueba } from './helpers/auth.js';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearApp, crearAppConSqlite } from '../src/app.js';
import { crearBaseDatos } from '../src/db/sqlite.js';
import { crearPedidosMemoriaRepository } from '../src/repositories/pedidos.repository.js';
import { crearPgMock } from '../src/repositories/productos.repository.js';

configurarAuthPruebas();

describe('RF4 · Control de acceso en GET /pedidos/:id (OWASP A01)', () => {
  it('responde 401 si no se envía identidad del solicitante', async () => {
    const repoPrueba = crearPedidosMemoriaRepository();
    const app = crearApp(crearPgMock(), repoPrueba);

    const creado = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'prod-1', cantidad: 1 }],
    });

    const res = await request(app).get(`/pedidos/${creado.body.id}`);

    expect(res.status).toBe(401);
    expect(res.body.error.codigo).toBe('NO_AUTENTICADO');
  });

  it('responde 403 si otro usuario o cooperativa intenta leer un pedido ajeno (IDOR)', async () => {
    const repoPrueba = crearPedidosMemoriaRepository();
    const app = crearApp(crearPgMock(), repoPrueba);

    const creado = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'prod-1', cantidad: 1 }],
    });

    const resOtroComprador = await request(app)
      .get(`/pedidos/${creado.body.id}`)
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.intruso)}`);
    expect(resOtroComprador.status).toBe(403);
    expect(resOtroComprador.body.error.codigo).toBe('ACCESO_DENEGADO');

    const resOtraCoop = await request(app)
      .get(`/pedidos/${creado.body.id}`)
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.cooperativa2)}`);
    expect(resOtraCoop.status).toBe(403);
    expect(resOtraCoop.body.error.codigo).toBe('ACCESO_DENEGADO');
  });

  it('permite consultar el pedido al comprador dueño o a su cooperativa (200)', async () => {
    const repoPrueba = crearPedidosMemoriaRepository();
    const app = crearApp(crearPgMock(), repoPrueba);

    const creado = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'prod-1', cantidad: 1 }],
    });

    const resComprador = await request(app)
      .get(`/pedidos/${creado.body.id}`)
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.comprador)}`);
    expect(resComprador.status).toBe(200);
    expect(resComprador.body.id).toBe(creado.body.id);

    const resCoop = await request(app)
      .get(`/pedidos/${creado.body.id}`)
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.cooperativa1)}`);
    expect(resCoop.status).toBe(200);
    expect(resCoop.body.id).toBe(creado.body.id);
  });
});

describe('RF4 · Flujo estricto de estados de pedidos (PATCH /pedidos/:id/estado)', () => {
  it('avanza en orden recibido -> preparado -> entregado y rechaza saltos inválidos o pedidos ajenos', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    const pedidoRes = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'prod-1', cantidad: 2 }],
    });
    const pedidoId = pedidoRes.body.id as string;

    const saltoInvalido = await request(app)
      .patch(`/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.cooperativa1)}`)
      .send({ estado: 'entregado' });
    expect(saltoInvalido.status).toBe(409);

    const otraCoop = await request(app)
      .patch(`/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.cooperativa2)}`)
      .send({ estado: 'preparado' });
    expect(otraCoop.status).toBe(403);

    const preparado = await request(app)
      .patch(`/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.cooperativa1)}`)
      .send({ estado: 'preparado' });
    expect(preparado.status).toBe(200);
    expect(preparado.body.estado).toBe('preparado');

    const entregado = await request(app)
      .patch(`/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${await crearToken(usuariosPrueba.cooperativa1)}`)
      .send({ estado: 'entregado' });
    expect(entregado.status).toBe(200);
    expect(entregado.body.estado).toBe('entregado');
  });
});
