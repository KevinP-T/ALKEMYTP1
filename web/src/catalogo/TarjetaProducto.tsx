import type { ProductoCatalogo } from './catalogo.types.js';
import styles from './TarjetaProducto.module.css';

export interface TarjetaProductoProps {
  producto: ProductoCatalogo;
  onAgregar?: (producto: ProductoCatalogo) => void;
}

/**
 * Muestra la tarjeta de un producto del catálogo con nombre, precio en pesos
 * y disponibilidad de stock (`"Sin stock"` cuando `stock === 0`).
 */
export function TarjetaProducto({ producto, onAgregar }: TarjetaProductoProps) {
  const precioFormateado = `$ ${producto.precio.toLocaleString('es-AR')}`;

  return (
    <article className={styles.tarjeta}>
      <h3 className={styles.titulo}>{producto.nombre}</h3>
      <p className={styles.precio}>{precioFormateado}</p>
      {producto.stock === 0 ? (
        <p className={styles.sinStock}>Sin stock</p>
      ) : (
        <p className={styles.stock}>Stock: {producto.stock}</p>
      )}
      {onAgregar && (
        <button
          type="button"
          className={styles.botonAgregar}
          disabled={producto.stock === 0}
          onClick={() => onAgregar(producto)}
        >
          {producto.stock === 0 ? 'No disponible' : 'Agregar al pedido'}
        </button>
      )}
    </article>
  );
}
