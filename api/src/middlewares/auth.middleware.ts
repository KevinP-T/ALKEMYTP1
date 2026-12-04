import type { Request } from 'express';
import { AppError } from '../errors/app-error.js';
import type { RolUsuario, Solicitante } from '../types/auth.types.js';

/**
 * Extrae la identidad enviada en cabeceras HTTP para controlar acceso por rol y cooperativa.
 */
export function extraerSolicitante(req: Request): Solicitante {
  const rawRol = req.header('x-usuario-rol')?.trim().toLowerCase();
  const rol: RolUsuario | undefined =
    rawRol === 'cooperativa' || rawRol === 'comprador' ? rawRol : undefined;
  const email = req.header('x-usuario-email')?.trim().toLowerCase() || undefined;
  const cooperativaId = req.header('x-cooperativa-id')?.trim() || undefined;

  return { rol, email, cooperativaId };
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
