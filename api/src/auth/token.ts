import { errors, jwtVerify, SignJWT } from 'jose';
import { AppError } from '../errors/app-error.js';
import type { UsuarioSesion } from '../types/auth.types.js';

const duracionPredeterminadaSegundos = 60 * 60;

function obtenerSecreto(): Uint8Array {
  const secreto = process.env.AUTH_SECRET;
  if (!secreto || !secreto.trim()) {
    throw new AppError(500, 'AUTH_SECRET_NO_CONFIGURADO', 'Debe configurar AUTH_SECRET.');
  }

  const clave = new TextEncoder().encode(secreto);
  if (clave.byteLength < 32) {
    throw new AppError(500, 'AUTH_SECRET_INVALIDO', 'AUTH_SECRET debe tener al menos 32 bytes.');
  }
  return clave;
}

function esUsuarioSesion(valor: unknown): valor is UsuarioSesion {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) return false;
  const usuario = valor as Record<string, unknown>;

  return (
    (usuario.rol === 'comprador' || usuario.rol === 'cooperativa') &&
    typeof usuario.email === 'string' &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usuario.email) &&
    typeof usuario.nombre === 'string' &&
    usuario.nombre.trim().length >= 2 &&
    (usuario.cooperativaId === undefined ||
      (typeof usuario.cooperativaId === 'string' && usuario.cooperativaId.trim().length > 0)) &&
    (usuario.rol !== 'cooperativa' || typeof usuario.cooperativaId === 'string')
  );
}

function datosUsuario(usuario: UsuarioSesion): UsuarioSesion {
  return {
    rol: usuario.rol,
    email: usuario.email,
    nombre: usuario.nombre,
    ...(usuario.cooperativaId !== undefined ? { cooperativaId: usuario.cooperativaId } : {}),
  };
}

/** AUTH_SECRET debe generarse aleatoriamente; la longitud no garantiza su entropía. */
export async function firmarToken(
  usuario: UsuarioSesion,
  duracionSegundos = duracionPredeterminadaSegundos,
): Promise<string> {
  const secreto = obtenerSecreto();
  if (!esUsuarioSesion(usuario)) {
    throw new AppError(400, 'USUARIO_INVALIDO', 'Los datos del usuario de sesión son inválidos.');
  }

  const ahora = Math.floor(Date.now() / 1000);
  if (
    !Number.isSafeInteger(duracionSegundos) ||
    duracionSegundos <= 0 ||
    !Number.isSafeInteger(ahora + duracionSegundos)
  ) {
    throw new AppError(400, 'DURACION_INVALIDA', 'La duración debe ser un número entero positivo de segundos válido.');
  }

  return new SignJWT({ ...datosUsuario(usuario) })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt(ahora)
    .setExpirationTime(ahora + duracionSegundos)
    .sign(secreto);
}

export async function verificarToken(token: string): Promise<UsuarioSesion> {
  const secreto = obtenerSecreto();
  try {
    const { payload } = await jwtVerify(token, secreto, {
      algorithms: ['HS256'],
      typ: 'JWT',
      requiredClaims: ['iat', 'exp'],
    });

    if (
      !esUsuarioSesion(payload) ||
      typeof payload.iat !== 'number' ||
      typeof payload.exp !== 'number' ||
      !Number.isSafeInteger(payload.iat) ||
      !Number.isSafeInteger(payload.exp) ||
      payload.iat < 0 ||
      payload.iat > Math.floor(Date.now() / 1000) ||
      payload.exp <= payload.iat
    ) {
      throw new AppError(401, 'TOKEN_INVALIDO', 'El token es inválido.');
    }

    return datosUsuario(payload);
  } catch (error) {
    if (error instanceof errors.JWTExpired) {
      throw new AppError(401, 'TOKEN_EXPIRADO', 'El token ha vencido.');
    }
    if (error instanceof errors.JOSEError) {
      throw new AppError(401, 'TOKEN_INVALIDO', 'El token es inválido.');
    }
    throw error;
  }
}
