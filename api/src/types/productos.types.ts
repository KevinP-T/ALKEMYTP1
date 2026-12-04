/**
 * Producto resumido expuesto por el catálogo público.
 * Contiene únicamente las columnas que consume el frontend.
 */
export interface ProductoCatalogo {
  id: string;
  nombre: string;
  precio: number;
  stock: number;
}

/**
 * Producto completo gestionado por una cooperativa en su ABM (RF2).
 */
export interface ProductoGestion extends ProductoCatalogo {
  cooperativaId: string;
  descuento: number;
}

export interface CrearProductoInput {
  nombre: string;
  precio: number;
  stock: number;
  descuento?: number;
}

export interface ActualizarProductoInput {
  nombre?: string;
  precio?: number;
  stock?: number;
  descuento?: number;
}

/**
 * Interfaz mínima compatible con `pg.Pool` / `pg.Client` para ejecutar
 * consultas SQL parametrizadas.
 */
export interface DbClient {
  query<T>(sql: string, params: readonly unknown[]): Promise<{ rows: T[] }>;
}

/**
 * Parámetros validados para consultar el catálogo paginado de productos.
 */
export interface ConsultarProductosParams {
  cooperativaId: string;
  pagina: number;
}

/**
 * Respuesta JSON del endpoint `GET /productos`.
 */
export interface ProductosResponse {
  productos: ProductoCatalogo[];
  pagina: number;
  porPagina: number;
}
