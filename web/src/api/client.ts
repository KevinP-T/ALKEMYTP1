export type RolUsuario = 'cooperativa' | 'comprador';

export interface UsuarioSesion {
  rol: RolUsuario;
  email: string;
  nombre: string;
  cooperativaId?: string;
  token: string;
}

interface ErrorApiBody {
  error?: {
    mensaje?: string;
  };
}

export function crearHeadersAuth(usuario: UsuarioSesion): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${usuario.token}`,
  };
}

export async function leerMensajeError(response: Response, fallback: string): Promise<string> {
  const body = (await response.json().catch(() => ({}))) as ErrorApiBody;
  return body.error?.mensaje ?? `${fallback} (HTTP ${response.status})`;
}
