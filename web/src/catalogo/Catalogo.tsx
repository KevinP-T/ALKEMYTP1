import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import type { ProductoCatalogo } from './catalogo.types.js';
import { cargarCatalogo } from './catalogoSlice.js';
import styles from './Catalogo.module.css';
import { TarjetaProducto } from './TarjetaProducto.js';

export interface CatalogoProps {
  cooperativaId: string;
  pagina?: number;
  apiBaseUrl?: string;
  onAgregarAlCarrito?: (producto: ProductoCatalogo) => void;
}

/**
 * Componente contenedor del catálogo de productos.
 * Consulta el slice `catalogo` mediante hooks tipados de Redux, dispara `cargarCatalogo`
 * y renderiza estados de carga, error, vacío o la grilla de `TarjetaProducto`.
 */
export function Catalogo({
  cooperativaId,
  pagina = 1,
  apiBaseUrl = '',
  onAgregarAlCarrito,
}: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { items, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    void dispatch(cargarCatalogo({ cooperativaId, pagina, apiBaseUrl }));
  }, [dispatch, cooperativaId, pagina, apiBaseUrl]);

  if (estado === 'loading') {
    return (
      <section className={styles.contenedor}>
        <p role="status" className={styles.estado}>
          Cargando catálogo...
        </p>
      </section>
    );
  }

  if (estado === 'failed') {
    return (
      <section className={styles.contenedor}>
        <p role="alert" className={styles.error}>
          {error ?? 'No se pudo cargar el catálogo.'}
        </p>
      </section>
    );
  }

  if (estado === 'succeeded' && items.length === 0) {
    return (
      <section className={styles.contenedor}>
        <p className={styles.estado}>No hay productos disponibles para esta cooperativa.</p>
      </section>
    );
  }

  return (
    <section className={styles.contenedor} aria-label="Catálogo de productos">
      <ul className={styles.grilla}>
        {items.map((producto) => (
          <li key={producto.id}>
            <TarjetaProducto producto={producto} onAgregar={onAgregarAlCarrito} />
          </li>
        ))}
      </ul>
    </section>
  );
}
