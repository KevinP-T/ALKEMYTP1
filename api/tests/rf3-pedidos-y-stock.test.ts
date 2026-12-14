import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearApp, crearAppConSqlite } from '../src/app.js';
import { crearBaseDatos } from '../src/db/sqlite.js';
import { AppError } from '../src/errors/app-error.js';
import { crearPedidosMemoriaRepository } from '../src/repositories/pedidos.repository.js';
import { crearPgMock } from '../src/repositories/productos.repository.js';
import { crearPedido } from '../src/services/pedidos.service.js';

describe('RF3 · Reglas de negocio de pedidos (stock, descuentos y redondeo)', () => {
  it('límite exacto de stock: permite pedir todo el stock disponible y lo deja en 0', () => {
    const repo = crearPedidosMemoriaRepository({
      cooperativas: [{ id: 'coop-1', nombre: 'Coop 1', activa: true }],
      productos: [
        { id: 'p-1', cooperativaId: 'coop-1', nombre: 'Quinua', precio: 1000, stock: 3, activo: true },
      ],
    });

    const pedido = crearPedido(repo, {
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'p-1', cantidad: 3 }],
    });

    expect(pedido.total).toBe(3000);
    expect(repo.buscarProducto('p-1')?.stock).toBe(0);
  });

  it('límite sin stock (stock = 0): rechaza con 409 STOCK_INSUFICIENTE', () => {
    const repo = crearPedidosMemoriaRepository({
      cooperativas: [{ id: 'coop-1', nombre: 'Coop 1', activa: true }],
      productos: [
        { id: 'p-1', cooperativaId: 'coop-1', nombre: 'Miel', precio: 1800, stock: 0, activo: true },
      ],
    });

    expect(() =>
      crearPedido(repo, {
        cooperativaId: 'coop-1',
        compradorNombre: 'Ana',
        compradorEmail: 'ana@example.com',
        items: [{ productoId: 'p-1', cantidad: 1 }],
      }),
    ).toThrowError(new AppError(409, 'STOCK_INSUFICIENTE', 'Stock insuficiente para Miel.'));
  });

  it('límite superior de stock (cantidad = stock + 1): rechaza con 409 y no descuenta otros ítems', () => {
    const repo = crearPedidosMemoriaRepository({
      cooperativas: [{ id: 'coop-1', nombre: 'Coop 1', activa: true }],
      productos: [
        { id: 'p-1', cooperativaId: 'coop-1', nombre: 'Quinua', precio: 1000, stock: 5, activo: true },
        { id: 'p-2', cooperativaId: 'coop-1', nombre: 'Miel', precio: 500, stock: 2, activo: true },
      ],
    });

    expect(() =>
      crearPedido(repo, {
        cooperativaId: 'coop-1',
        compradorNombre: 'Ana',
        compradorEmail: 'ana@example.com',
        items: [
          { productoId: 'p-1', cantidad: 2 },
          { productoId: 'p-2', cantidad: 3 },
        ],
      }),
    ).toThrowError(new AppError(409, 'STOCK_INSUFICIENTE', 'Stock insuficiente para Miel.'));

    expect(repo.buscarProducto('p-1')?.stock).toBe(5);
  });

  it('límites válidos de descuento (0 y 1): calcula precio completo con 0 y total 0 con 1', () => {
    const repo = crearPedidosMemoriaRepository({
      cooperativas: [{ id: 'coop-1', nombre: 'Coop 1', activa: true }],
      productos: [
        { id: 'p-0', cooperativaId: 'coop-1', nombre: 'Sin desc', precio: 100, descuento: 0, stock: 2, activo: true },
        { id: 'p-1', cooperativaId: 'coop-1', nombre: 'Gratis', precio: 500, descuento: 1, stock: 2, activo: true },
      ],
    });

    const pedido = crearPedido(repo, {
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana',
      compradorEmail: 'ana@example.com',
      items: [
        { productoId: 'p-0', cantidad: 1 },
        { productoId: 'p-1', cantidad: 1 },
      ],
    });

    expect(pedido.items[0]?.subtotal).toBe(100);
    expect(pedido.items[1]?.subtotal).toBe(0);
    expect(pedido.total).toBe(100);
  });

  it('descuento fuera de rango (< 0 o > 1): lanza 422 DESCUENTO_INVALIDO', () => {
    const repoNegativo = crearPedidosMemoriaRepository({
      cooperativas: [{ id: 'coop-1', nombre: 'Coop 1', activa: true }],
      productos: [
        { id: 'p-1', cooperativaId: 'coop-1', nombre: 'A', precio: 100, descuento: -0.01, stock: 5, activo: true },
      ],
    });
    const repoMayorUno = crearPedidosMemoriaRepository({
      cooperativas: [{ id: 'coop-1', nombre: 'Coop 1', activa: true }],
      productos: [
        { id: 'p-1', cooperativaId: 'coop-1', nombre: 'B', precio: 100, descuento: 1.01, stock: 5, activo: true },
      ],
    });

    expect(() =>
      crearPedido(repoNegativo, {
        cooperativaId: 'coop-1',
        compradorNombre: 'Ana',
        compradorEmail: 'ana@example.com',
        items: [{ productoId: 'p-1', cantidad: 1 }],
      }),
    ).toThrowError(new AppError(422, 'DESCUENTO_INVALIDO', 'El descuento configurado para A es inválido.'));

    expect(() =>
      crearPedido(repoMayorUno, {
        cooperativaId: 'coop-1',
        compradorNombre: 'Ana',
        compradorEmail: 'ana@example.com',
        items: [{ productoId: 'p-1', cantidad: 1 }],
      }),
    ).toThrowError(new AppError(422, 'DESCUENTO_INVALIDO', 'El descuento configurado para B es inválido.'));
  });

  it('redondea subtotales a 2 decimales y rechaza productos de otra cooperativa (422)', () => {
    const repo = crearPedidosMemoriaRepository({
      cooperativas: [
        { id: 'coop-1', nombre: 'Coop 1', activa: true },
        { id: 'coop-2', nombre: 'Coop 2', activa: true },
      ],
      productos: [
        { id: 'p-dec', cooperativaId: 'coop-1', nombre: 'Harina', precio: 100.33, descuento: 0.15, stock: 5, activo: true },
        { id: 'p-otra', cooperativaId: 'coop-2', nombre: 'Papines', precio: 300, stock: 5, activo: true },
      ],
    });

    const pedido = crearPedido(repo, {
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'p-dec', cantidad: 2 }],
    });
    expect(pedido.total).toBe(170.56);

    expect(() =>
      crearPedido(repo, {
        cooperativaId: 'coop-1',
        compradorNombre: 'Ana',
        compradorEmail: 'ana@example.com',
        items: [{ productoId: 'p-otra', cantidad: 1 }],
      }),
    ).toThrowError(new AppError(422, 'PRODUCTO_OTRA_COOPERATIVA', 'El producto Papines pertenece a otra cooperativa.'));
  });
});

describe('RF3 · Endpoint POST /pedidos (memoria y SQLite)', () => {
  it('crea un pedido válido (201), calcula el total en servidor y descuenta stock en memoria', async () => {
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

  it('responde 400 cuando el payload es inválido (items vacío o cantidad 0)', async () => {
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

  it('responde 409 STOCK_INSUFICIENTE cuando un producto no tiene stock', async () => {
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

  it('descuenta stock en SQLite al confirmar y rechaza con 409 si otro pedido supera el restante', async () => {
    const app = crearAppConSqlite(crearBaseDatos(':memory:', true));

    // prod-1: precio 2500, descuento 0.1, stock 12 -> 4 unidades dejan stock en 8
    const pedidoRes = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Ana Quispe',
      compradorEmail: 'ana@example.com',
      items: [{ productoId: 'prod-1', cantidad: 4 }],
    });
    expect(pedidoRes.status).toBe(201);
    expect(pedidoRes.body.estado).toBe('recibido');
    expect(pedidoRes.body.total).toBe(9000);

    const excesoRes = await request(app).post('/pedidos').send({
      cooperativaId: 'coop-1',
      compradorNombre: 'Luis',
      compradorEmail: 'luis@example.com',
      items: [{ productoId: 'prod-1', cantidad: 9 }],
    });
    expect(excesoRes.status).toBe(409);
  });
});
