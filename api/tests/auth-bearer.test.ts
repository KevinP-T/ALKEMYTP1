import request from 'supertest';
import type { Express } from 'express';
import { SignJWT } from 'jose';
import { describe, expect, it } from 'vitest';
import { crearAppConSqlite } from '../src/app.js';
import { crearBaseDatos } from '../src/db/sqlite.js';
import { configurarAuthPruebas, crearToken, usuariosPrueba } from './helpers/auth.js';

configurarAuthPruebas();

interface RutaProtegida {
  metodo: 'get' | 'post' | 'patch' | 'delete';
  ruta: string;
  cuerpo?: Record<string, unknown>;
}

const rutasProtegidas: RutaProtegida[] = [
  { metodo: 'get', ruta: '/productos/gestion' },
  { metodo: 'post', ruta: '/productos', cuerpo: { nombre: 'Producto de prueba', precio: 100, stock: 1 } },
  { metodo: 'patch', ruta: '/productos/prod-1', cuerpo: { stock: 1 } },
  { metodo: 'delete', ruta: '/productos/prod-1' },
  { metodo: 'get', ruta: '/pedidos' },
  { metodo: 'get', ruta: '/pedidos/pedido-inexistente' },
  { metodo: 'patch', ruta: '/pedidos/pedido-inexistente/estado', cuerpo: { estado: 'preparado' } },
  { metodo: 'get', ruta: '/ventas' },
];

async function conAplicacion(verificar: (app: Express) => Promise<void>): Promise<void> {
  const db = crearBaseDatos(':memory:', true);
  try {
    await verificar(crearAppConSqlite(db));
  } finally {
    db.close();
  }
}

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

  it.each(rutasProtegidas)('rechaza cabeceras inventadas en $metodo $ruta', async ({ metodo, ruta, cuerpo }) => {
    await conAplicacion(async (app) => {
      const solicitud = request(app)[metodo](ruta)
        .set('x-usuario-rol', 'cooperativa')
        .set('x-usuario-email', 'ana@example.com')
        .set('x-cooperativa-id', 'coop-1');
      const res = await (cuerpo ? solicitud.send(cuerpo) : solicitud);
      expect(res.status).toBe(401);
      expect(res.body.error.codigo).toBe('NO_AUTENTICADO');
    });
  });

  it('usa la identidad del JWT e ignora cabeceras contradictorias', async () => {
    await conAplicacion(async (app) => {
      const token = await crearToken(usuariosPrueba.cooperativa1);
      const res = await request(app).get('/ventas')
        .set('Authorization', `bEaReR   ${token}`)
        .set('x-usuario-rol', 'comprador')
        .set('x-usuario-email', 'intruso@example.com')
        .set('x-cooperativa-id', 'coop-2');
      expect(res.status).toBe(200);
      expect(res.body.cooperativaId).toBe('coop-1');
    });
  });

  it.each(rutasProtegidas)('exige token en $metodo $ruta', async ({ metodo, ruta, cuerpo }) => {
    await conAplicacion(async (app) => {
      const solicitud = request(app)[metodo](ruta);
      const res = await (cuerpo ? solicitud.send(cuerpo) : solicitud);
      expect(res.status).toBe(401);
      expect(res.body.error.codigo).toBe('NO_AUTENTICADO');
    });
  });

  it.each(['Basic abc', 'Bearer', 'Bearer ', 'Bearer token extra', 'Bearer invalido', 'Bearer a.b.c'])(
    'rechaza Authorization malformado: %j', async (autorizacion) => {
      await conAplicacion(async (app) => {
        const res = await request(app).get('/ventas').set('Authorization', autorizacion);
        expect(res.status).toBe(401);
        expect(res.body.error.codigo).toBe('TOKEN_INVALIDO');
      });
    },
  );

  it('rechaza un JWT cuyo payload fue alterado conservando la firma', async () => {
    await conAplicacion(async (app) => {
      const token = await crearToken(usuariosPrueba.cooperativa2);
      const [cabecera, datos, firma] = token.split('.');
      if (!datos) throw new Error('Falta payload en el token de prueba.');
      const payload = JSON.parse(Buffer.from(datos, 'base64url').toString()) as Record<string, unknown>;
      payload.cooperativaId = 'coop-1';
      const alterado = Buffer.from(JSON.stringify(payload)).toString('base64url');
      const res = await request(app).get('/ventas')
        .set('Authorization', `Bearer ${cabecera}.${alterado}.${firma}`);
      expect(res.status).toBe(401);
      expect(res.body.error.codigo).toBe('TOKEN_INVALIDO');
    });
  });

  it.each(rutasProtegidas.filter(({ ruta }) => ruta !== '/pedidos' && ruta !== '/pedidos/pedido-inexistente'))(
    'impide elevar comprador a cooperativa en $metodo $ruta', async ({ metodo, ruta, cuerpo }) => {
      await conAplicacion(async (app) => {
        const token = await crearToken({ ...usuariosPrueba.comprador, cooperativaId: 'coop-1' });
        const solicitud = request(app)[metodo](ruta)
          .set('Authorization', `Bearer ${token}`)
          .set('x-usuario-rol', 'cooperativa')
          .set('x-cooperativa-id', 'coop-1');
        const res = await (cuerpo ? solicitud.send(cuerpo) : solicitud);
        expect(res.status).toBe(403);
        expect(res.body.error.codigo).toBe('ACCESO_DENEGADO');
      });
    },
  );

  it('limita una cooperativa a sus pedidos aunque su email coincida con el comprador', async () => {
    await conAplicacion(async (app) => {
      const creado = await request(app).post('/pedidos').send({
        cooperativaId: 'coop-1',
        compradorNombre: 'Ana Quispe',
        compradorEmail: 'ana@example.com',
        items: [{ productoId: 'prod-1', cantidad: 1 }],
      });
      expect(creado.status).toBe(201);
      const token = await crearToken({ ...usuariosPrueba.cooperativa2, email: 'ana@example.com' });
      const listado = await request(app).get('/pedidos').set('Authorization', `Bearer ${token}`);
      expect(listado.status).toBe(200);
      expect(listado.body.pedidos).toEqual([]);
      const detalle = await request(app).get(`/pedidos/${creado.body.id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(detalle.status).toBe(403);
    });
  });

  it('permite Authorization en preflight y retira cabeceras antiguas de CORS', async () => {
    await conAplicacion(async (app) => {
      const res = await request(app).options('/ventas')
        .set('Origin', 'http://localhost:5173')
        .set('Access-Control-Request-Headers', 'Authorization');
      expect(res.status).toBe(204);
      expect(res.headers['access-control-allow-headers']).toBe('Content-Type, Authorization');
    });
  });

  it('rechaza un token con firma válida pero vencido', async () => {
    await conAplicacion(async (app) => {
      const ahora = Math.floor(Date.now() / 1000);
      const token = await new SignJWT({ ...usuariosPrueba.cooperativa1 })
        .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
        .setIssuedAt(ahora - 120)
        .setExpirationTime(ahora - 60)
        .sign(new TextEncoder().encode(process.env.AUTH_SECRET));
      const res = await request(app).get('/ventas').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(401);
      expect(res.body.error.codigo).toBe('TOKEN_EXPIRADO');
    });
  });

  it.each<RutaProtegida>([
    { metodo: 'get', ruta: '/pedidos/%20' },
    { metodo: 'patch', ruta: '/pedidos/pedido-inexistente/estado', cuerpo: { estado: 'inventado' } },
    { metodo: 'patch', ruta: '/pedidos/%20/estado', cuerpo: { estado: 'preparado' } },
  ])('autentica antes de validar datos en $metodo $ruta', async ({ metodo, ruta, cuerpo }) => {
    await conAplicacion(async (app) => {
      const solicitud = request(app)[metodo](ruta);
      const res = await (cuerpo ? solicitud.send(cuerpo) : solicitud);
      expect(res.status).toBe(401);
      expect(res.body.error.codigo).toBe('NO_AUTENTICADO');
    });
  });
});
