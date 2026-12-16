import { afterEach, beforeEach, vi } from 'vitest';
import { firmarToken } from '../../src/auth/token.js';
import type { UsuarioSesion } from '../../src/types/auth.types.js';

export const usuariosPrueba = {
  cooperativa1: { rol: 'cooperativa', email: 'quebrada@feria.local', nombre: 'Manos de la Quebrada', cooperativaId: 'coop-1' },
  cooperativa2: { rol: 'cooperativa', email: 'puna@feria.local', nombre: 'Puna Alta', cooperativaId: 'coop-2' },
  comprador: { rol: 'comprador', email: 'ana@example.com', nombre: 'Ana Quispe' },
  intruso: { rol: 'comprador', email: 'intruso@example.com', nombre: 'Otro comprador' },
} satisfies Record<string, UsuarioSesion>;

export function configurarAuthPruebas(): void {
  beforeEach(() => {
    // Valor ficticio exclusivo de las pruebas, nunca usar en producción.
    vi.stubEnv('AUTH_SECRET', 'solo-pruebas-no-usar-en-produccion-'.repeat(2));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });
}

export function crearToken(usuario: UsuarioSesion, duracionSegundos?: number): Promise<string> {
  return firmarToken(usuario, duracionSegundos);
}
