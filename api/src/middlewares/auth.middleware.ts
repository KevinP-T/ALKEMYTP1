import type { Request } from 'express';
import { verificarToken } from '../auth/token.js';
import { AppError } from '../errors/app-error.js';
import type { Solicitante } from '../types/auth.types.js';

/**
 * Obtiene la identidad exclusivamente de un JWT Bearer cuya firma y vigencia son válidas.
 */
export async function extraerSolicitante(req: Request): Promise<Solicitante> {
  const autorizacion = req.header('Authorization');
  if (!autorizacion) {
    throw new AppError(401, 'NO_AUTENTICADO', 'Debe enviar un token de sesión.');
  }

  const token = /^Bearer[ \t]+(\S+)$/i.exec(autorizacion.trim())?.[1];
  if (!token) {
    throw new AppError(401, 'TOKEN_INVALIDO', 'Debe enviar Authorization: Bearer <token>.');
  }

  const { rol, email, cooperativaId } = await verificarToken(token);
  return {
    rol,
    email,
    ...(rol === 'cooperativa' ? { cooperativaId } : {}),
  };
}

/**
 * Verifica que el solicitante esté autenticado como cooperativa y devuelve su `cooperativaId`.
 */
export function requerirCooperativa(solicitante: Solicitante): string {
  if (!solicitante.email && !solicitante.cooperativaId) {
    throw new AppError(401, 'NO_AUTENTICADO', 'Debe iniciar sesión como cooperativa para realizar esta acción.');
  }

  if (solicitante.rol === 'comprador' || !solicitante.cooperativaId) {
    throw new AppError(403, 'ACCESO_DENEGADO', 'Solo una cooperativa autorizada puede realizar esta acción.');
  }

  return solicitante.cooperativaId;
}
