export type RolUsuario = 'cooperativa' | 'comprador';

export interface Solicitante {
  rol?: RolUsuario;
  email?: string;
  cooperativaId?: string;
}

export interface UsuarioSesion {
  rol: RolUsuario;
  email: string;
  nombre: string;
  cooperativaId?: string;
}

export interface CooperativaResumen {
  id: string;
  nombre: string;
  localidad: string;
  email: string;
}
