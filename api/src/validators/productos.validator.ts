import { AppError } from '../errors/app-error.js';
import type {
  ActualizarProductoInput,
  ConsultarProductosParams,
  CrearProductoInput,
} from '../types/productos.types.js';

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

/**
 * Valida el payload de `POST /productos` para alta de producto (RF2).
 */
export function validarCrearProducto(body: unknown): CrearProductoInput {
  if (typeof body !== 'object' || body === null) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El cuerpo de la solicitud es obligatorio.');
  }

  const { nombre, precio, stock, descuento } = body as Record<string, unknown>;

  if (typeof nombre !== 'string' || nombre.trim().length < 2) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El nombre del producto debe tener al menos 2 caracteres.');
  }
  if (typeof precio !== 'number' || !Number.isFinite(precio) || precio <= 0) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El precio debe ser un número mayor a 0.');
  }
  if (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El stock debe ser un número entero mayor o igual a 0.');
  }
  if (descuento !== undefined && (typeof descuento !== 'number' || !Number.isFinite(descuento) || descuento < 0 || descuento > 1)) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El descuento debe estar entre 0 y 1.');
  }

  return {
    nombre: nombre.trim(),
    precio,
    stock,
    descuento: descuento ?? 0,
  };
}

/**
 * Valida el payload parcial de `PATCH /productos/:id` (RF2).
 */
export function validarActualizarProducto(body: unknown): ActualizarProductoInput {
  if (typeof body !== 'object' || body === null) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'El cuerpo de la solicitud es obligatorio.');
  }

  const { nombre, precio, stock, descuento } = body as Record<string, unknown>;
  const cambios: ActualizarProductoInput = {};

  if (nombre !== undefined) {
    if (typeof nombre !== 'string' || nombre.trim().length < 2) {
      throw new AppError(400, 'DATOS_INVALIDOS', 'El nombre debe tener al menos 2 caracteres.');
    }
    cambios.nombre = nombre.trim();
  }
  if (precio !== undefined) {
    if (typeof precio !== 'number' || !Number.isFinite(precio) || precio <= 0) {
      throw new AppError(400, 'DATOS_INVALIDOS', 'El precio debe ser un número mayor a 0.');
    }
    cambios.precio = precio;
  }
  if (stock !== undefined) {
    if (typeof stock !== 'number' || !Number.isInteger(stock) || stock < 0) {
      throw new AppError(400, 'DATOS_INVALIDOS', 'El stock debe ser un entero mayor o igual a 0.');
    }
    cambios.stock = stock;
  }
  if (descuento !== undefined) {
    if (typeof descuento !== 'number' || !Number.isFinite(descuento) || descuento < 0 || descuento > 1) {
      throw new AppError(400, 'DATOS_INVALIDOS', 'El descuento debe estar entre 0 y 1.');
    }
    cambios.descuento = descuento;
  }

  if (Object.keys(cambios).length === 0) {
    throw new AppError(400, 'DATOS_INVALIDOS', 'Debe enviar al menos un campo para actualizar.');
  }

  return cambios;
}

export function validarProductoId(rawId: unknown): string {
  if (typeof rawId !== 'string' || rawId.trim().length === 0) {
    throw new AppError(400, 'ID_INVALIDO', 'El id del producto es obligatorio.');
  }
  return rawId.trim();
}
