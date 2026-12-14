import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearApp } from '../src/app.js';
import { crearPedidosMemoriaRepository } from '../src/repositories/pedidos.repository.js';
import { crearPgMock } from '../src/repositories/productos.repository.js';

describe('POST /pedidos (integración con Supertest y base de prueba)', () => {
  it('crea un pedido válido (201), calcula el total en el servidor y descuenta stock en la base de prueba', async () => {
    const repoPrueba = crearPedidosMemoriaRepository();
    const app = crearApp(crearPgMock(), repoPrueba);

    const res = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'Ana@Example.com',
      items: [
        { productoId: 'prod-1', cantidad: 2 },
        { productoId: 'prod-3', cantidad: 2 },
      ],
    });

    expect(res.status).toBe(201);
    expect(res.body.id).toBe('ped-1');
    expect(res.body.estado).toBe('recibido');
    expect(res.body.compradorEmail).toBe('ana@example.com');
    // prod-1: 2500 * 2 * 0.9 = 4500; prod-3: 100.33 * 2 * 0.85 = 170.56 -> total = 4670.56
    expect(res.body.total).toBe(4670.56);
    expect(repoPrueba.buscarProducto('prod-1')?.stock).toBe(8);
    expect(repoPrueba.buscarProducto('prod-3')?.stock).toBe(3);
  });

  it('responde 400 cuando el payload es inválido (items vacío, email inválido o cantidad 0)', async () => {
    const app = crearApp(crearPgMock(), crearPedidosMemoriaRepository());

    const resVacio = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [],
    });
    expect(resVacio.status).toBe(400);
    expect(resVacio.body.error.codigo).toBe('ITEMS_INVALIDOS');

    const resCantidad = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'prod-1', cantidad: 0 }],
    });
    expect(resCantidad.status).toBe(400);
    expect(resCantidad.body.error.codigo).toBe('ITEMS_INVALIDOS');
  });

  it('responde 409 STOCK_INSUFICIENTE cuando un producto no tiene stock suficiente', async () => {
    const app = crearApp(crearPgMock(), crearPedidosMemoriaRepository());

    const res = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'prod-2', cantidad: 1 }],
    });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      error: {
        codigo: 'STOCK_INSUFICIENTE',
        mensaje: 'Stock insuficiente para Miel de caña 500g.',
      },
    });
  });
});

describe('GET /pedidos/:id · Control de acceso (OWASP A01:2025)', () => {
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
      .set('x-usuario-email', 'intruso@example.com');
    expect(resOtroComprador.status).toBe(403);
    expect(resOtroComprador.body.error.codigo).toBe('ACCESO_DENEGADO');

    const resOtraCoop = await request(app)
      .get(`/pedidos/${creado.body.id}`)
      .set('x-cooperativa-id', 'coop-2');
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
      .set('x-usuario-email', 'ana@example.com');
    expect(resComprador.status).toBe(200);
    expect(resComprador.body.id).toBe(creado.body.id);

    const resCoop = await request(app)
      .get(`/pedidos/${creado.body.id}`)
      .set('x-cooperativa-id', 'coop-1');
    expect(resCoop.status).toBe(200);
    expect(resCoop.body.id).toBe(creado.body.id);
  });
});
