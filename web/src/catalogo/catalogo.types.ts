/**
 * Producto mostrado en la grilla del catálogo de Feria Andina.
 */
export interface ProductoCatalogo {
  id: string;
  nombre: string;
  precio: number;
  descuento: number;
  stock: number;
}

export interface ProductoGestion extends ProductoCatalogo {
  cooperativaId: string;
}

export interface CooperativaInfo {
  id: string;
  nombre: string;
  localidad: string;
  email: string;
}

export type EstadoCarga = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface CatalogoState {
  items: ProductoCatalogo[];
  gestionItems: ProductoGestion[];
  cooperativas: CooperativaInfo[];
  cooperativasEstado: EstadoCarga;
  cooperativasError: string | null;
  estado: EstadoCarga;
  error: string | null;
}

export interface ProductosApiResponse {
  productos: ProductoCatalogo[];
  pagina: number;
  porPagina: number;
}
