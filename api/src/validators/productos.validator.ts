import { AppError } from '../errors/app-error.js';
import type { ConsultarProductosParams } from '../types/productos.types.js';

/**
 * Valida los query params de `GET /productos`.
 * Exige `cooperativaId` no vacío y `pagina` entero >= 1 (por defecto 1).
 * Lanza `AppError(400)` si algún parámetro es inválido.
 */
export function validarConsultaProductos(query: Record<string, unknown>): ConsultarProductosParams {
  const rawCoop = query.cooperativaId;
  if (typeof rawCoop !== 'string' || rawCoop.trim().length === 0) {
    throw new AppError(400, 'COOPERATIVA_ID_REQUERIDO', 'El parámetro cooperativaId es obligatorio.');
  }

  const rawPagina = query.pagina;
  if (rawPagina === undefined) {
    return { cooperativaId: rawCoop.trim(), pagina: 1 };
  }

  if (typeof rawPagina !== 'string' || !/^[1-9]\d*$/.test(rawPagina.trim())) {
    throw new AppError(400, 'PAGINA_INVALIDA', 'El parámetro pagina debe ser un número entero mayor o igual a 1.');
  }

  return {
    cooperativaId: rawCoop.trim(),
    pagina: Number(rawPagina.trim()),
  };
}
