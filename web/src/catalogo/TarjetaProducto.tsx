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
  const sinStock = producto.stock === 0;

  return (
    <article className={styles.tarjeta}>
      <div className={styles.bannerVisual} aria-hidden="true">
        <span className={styles.etiquetaOrigen}>Origen regional</span>
        {sinStock && <span className={styles.badgeSinStock}>Agotado</span>}
      </div>

      <div className={styles.cuerpo}>
        <h3 className={styles.titulo}>{producto.nombre}</h3>

        <div className={styles.metaFila}>
          <p className={styles.precio}>{precioFormateado}</p>
          {sinStock ? (
            <p className={styles.sinStock}>Sin stock</p>
          ) : (
            <p className={styles.stock}>Stock: {producto.stock}</p>
          )}
        </div>

        {onAgregar && (
          <button
            type="button"
            className={styles.botonAgregar}
            disabled={sinStock}
            onClick={() => onAgregar(producto)}
          >
            {sinStock ? 'No disponible' : 'Agregar al pedido'}
          </button>
        )}
      </div>
    </article>
  );
}
