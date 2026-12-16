import type { NextFunction, Request, Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { firmarToken } from '../auth/token.js';
import { normalizarFila } from '../db/sqlite.js';
import { AppError } from '../errors/app-error.js';
import type { CooperativaResumen, UsuarioSesion } from '../types/auth.types.js';

interface CooperativaRow {
  id: string;
  nombre: string;
  localidad: string;
  email: string;
}

/**
 * Controladores de autenticación simple (RF1) y listado de cooperativas activas.
 */
export function crearAuthController(db: DatabaseSync) {
  return {
    async login(
      req: Request,
      res: Response<{ usuario: UsuarioSesion; token: string }>,
      next: NextFunction,
    ): Promise<void> {
      try {
        if (typeof req.body !== 'object' || req.body === null) {
          throw new AppError(400, 'DATOS_INVALIDOS', 'El cuerpo de la solicitud es obligatorio.');
        }

        const { rol, email, nombre, cooperativaId } = req.body as Record<string, unknown>;
        if (rol !== 'cooperativa' && rol !== 'comprador') {
          throw new AppError(400, 'ROL_INVALIDO', 'El rol debe ser "cooperativa" o "comprador".');
        }

        if (rol === 'cooperativa') {
          const emailLimpio = typeof email === 'string' ? email.trim().toLowerCase() : '';
          const coopLimpia = typeof cooperativaId === 'string' ? cooperativaId.trim() : '';

          if (!emailLimpio && !coopLimpia) {
            throw new AppError(400, 'DATOS_INVALIDOS', 'Debe indicar email o cooperativaId.');
          }

          const row = coopLimpia
            ? db
                .prepare('SELECT id, nombre, localidad, email FROM cooperativas WHERE id = ? AND activa = 1')
                .get(coopLimpia)
            : db
                .prepare('SELECT id, nombre, localidad, email FROM cooperativas WHERE LOWER(email) = ? AND activa = 1')
                .get(emailLimpio);

          if (!row) {
            throw new AppError(404, 'COOPERATIVA_NO_ENCONTRADA', 'No existe una cooperativa activa con esos datos.');
          }

          const coop = normalizarFila<CooperativaRow>(row);
          const usuario: UsuarioSesion = {
            rol: 'cooperativa',
            email: coop.email,
            nombre: coop.nombre,
            cooperativaId: coop.id,
          };
          const token = await firmarToken(usuario);
          res.status(200).json({ usuario, token });
          return;
        }

        if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
          throw new AppError(400, 'DATOS_INVALIDOS', 'Debe ingresar un email válido.');
        }

        const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
        if (nombreLimpio.length < 2) {
          throw new AppError(400, 'DATOS_INVALIDOS', 'El nombre debe tener al menos 2 caracteres.');
        }

        const usuario: UsuarioSesion = {
          rol: 'comprador',
          email: email.trim().toLowerCase(),
          nombre: nombreLimpio,
        };
        const token = await firmarToken(usuario);
        res.status(200).json({ usuario, token });
      } catch (err) {
        next(err);
      }
    },

    listarCooperativas(
      _req: Request,
      res: Response<{ cooperativas: CooperativaResumen[] }>,
      next: NextFunction,
    ): void {
      try {
        const rows = db
          .prepare('SELECT id, nombre, localidad, email FROM cooperativas WHERE activa = 1 ORDER BY nombre ASC')
          .all();
        const cooperativas = rows.map((r) => normalizarFila<CooperativaResumen>(r));
        res.status(200).json({ cooperativas });
      } catch (err) {
        next(err);
      }
    },
  };
}
