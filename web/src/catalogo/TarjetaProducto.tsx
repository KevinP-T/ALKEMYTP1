import type { ProductoCatalogo } from './catalogo.types.js';
import { obtenerImagenProducto } from './imagenesProductos.js';
import styles from './TarjetaProducto.module.css';

export interface TarjetaProductoProps {
  producto: ProductoCatalogo;
  onAgregar?: (producto: ProductoCatalogo) => void;
}

function normalizarDescuento(descuento: number): number {
  if (!Number.isFinite(descuento)) return 0;
  return Math.min(Math.max(descuento, 0), 1);
}

function calcularPrecioConDescuento(precio: number, descuento: number): number {
  return Math.round((precio * (1 - descuento) + Number.EPSILON) * 100) / 100;
}

/**
 * Muestra la tarjeta de un producto del catálogo con nombre, precio en pesos
 * (tachado, final y etiqueta `% OFF` cuando tiene descuento) y disponibilidad
 * de stock (`"Sin stock"` cuando `stock === 0`).
 */
export function TarjetaProducto({ producto, onAgregar }: TarjetaProductoProps) {
  const descuento = normalizarDescuento(producto.descuento);
  const porcentajeDescuento = Math.round(descuento * 100);
  const tieneDescuento = descuento > 0 && porcentajeDescuento > 0;
  const precioOriginalFormateado = `$ ${producto.precio.toLocaleString('es-AR')}`;
  const precioFinalFormateado = `$ ${calcularPrecioConDescuento(producto.precio, descuento).toLocaleString('es-AR')}`;
  const sinStock = producto.stock === 0;
  const imagenUrl = obtenerImagenProducto(producto.id);

  return (
    <article className={styles.tarjeta}>
      <div className={styles.bannerVisual}>
        {imagenUrl && (
          <img
            src={imagenUrl}
            alt={producto.nombre}
            className={styles.imagen}
            loading="lazy"
          />
        )}
        <div className={styles.badgesBanner} aria-hidden="true">
          <span className={styles.etiquetaOrigen}>Origen regional</span>
          {sinStock && <span className={styles.badgeSinStock}>Agotado</span>}
        </div>
      </div>

      <div className={styles.cuerpo}>
        <h3 className={styles.titulo}>{producto.nombre}</h3>

        <div className={styles.metaFila}>
          {tieneDescuento ? (
            <div className={styles.bloquePrecio}>
              <del className={styles.precioOriginal}>{precioOriginalFormateado}</del>
              <span className={styles.precio}>{precioFinalFormateado}</span>
              <span className={styles.badgeDescuento}>{porcentajeDescuento}% OFF</span>
            </div>
          ) : (
            <p className={styles.precio}>{precioOriginalFormateado}</p>
          )}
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
