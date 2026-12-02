/**
 * Producto mostrado en la grilla del catálogo de Feria Andina.
 */
export interface ProductoCatalogo {
  id: string;
  nombre: string;
  precio: number;
  stock: number;
}

export type EstadoCarga = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface CatalogoState {
  items: ProductoCatalogo[];
  estado: EstadoCarga;
  error: string | null;
}

export interface ProductosApiResponse {
  productos: ProductoCatalogo[];
  pagina: number;
  porPagina: number;
}
