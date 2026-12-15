import type { UsuarioSesion } from '../api/client.js';
import { cargarCatalogo } from '../catalogo/catalogoSlice.js';
import { cargarPedidos } from '../pedidos/pedidosSlice.js';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { calcularTotal } from './calcularTotal.js';
import styles from './CarritoPanel.module.css';
import { actualizarCantidadCarrito, confirmarPedido, vaciarCarrito } from './carritoSlice.js';

export interface CarritoPanelProps {
  usuario: UsuarioSesion;
  cooperativaSeleccionada: string;
}

function normalizarDescuento(descuento: number): number {
  if (!Number.isFinite(descuento)) return 0;
  return Math.min(Math.max(descuento, 0), 1);
}

function calcularPrecioUnitarioFinal(precio: number, descuento: number): number {
  return Math.round((precio * (1 - descuento) + Number.EPSILON) * 100) / 100;
}

/**
 * Panel del carrito para el comprador: ajusta cantidades sin exceder el stock
 * y confirma el pedido contra `POST /pedidos` (RF3).
 */
export function CarritoPanel({ usuario, cooperativaSeleccionada }: CarritoPanelProps) {
  const dispatch = useAppDispatch();
  const { items, cooperativaId, enviando, error, ultimoPedidoId } = useAppSelector(
    (state) => state.carrito,
  );

  const total = calcularTotal(
    items.map((item) => ({
      precio: item.precio,
      cantidad: item.cantidad,
      descuento: normalizarDescuento(item.descuento),
    })),
  );
  const totalUnidades = items.reduce((acc, item) => acc + item.cantidad, 0);

  const handleConfirmar = async () => {
    const coopDestino = cooperativaId ?? cooperativaSeleccionada;
    const resultado = await dispatch(
      confirmarPedido({
        cooperativaId: coopDestino,
        compradorNombre: usuario.nombre,
        compradorEmail: usuario.email,
        items,
      }),
    );
    if (confirmarPedido.fulfilled.match(resultado)) {
      void dispatch(cargarCatalogo({ cooperativaId: coopDestino }));
      void dispatch(cargarPedidos(usuario));
    }
  };

  return (
    <aside className={styles.caja} aria-label="Mi pedido">
      <div className={styles.cabecera}>
        <h3 className={styles.titulo}>Mi pedido</h3>
        {totalUnidades > 0 && <span className={styles.contadorPill}>{totalUnidades} ítems</span>}
      </div>

      {items.length === 0 ? (
        <p className={styles.vacio}>Agregá productos del catálogo para armar tu pedido.</p>
      ) : (
        <>
          <ul className={styles.lista}>
            {items.map((item) => {
              const descuento = normalizarDescuento(item.descuento);
              const porcentajeDescuento = Math.round(descuento * 100);
              const tieneDescuento = descuento > 0 && porcentajeDescuento > 0;
              const precioUnitario = tieneDescuento
                ? calcularPrecioUnitarioFinal(item.precio, descuento)
                : item.precio;

              return (
                <li key={item.productoId} className={styles.item}>
                  <div>
                    <strong className={styles.itemNombre}>{item.nombre}</strong>
                    <div className={styles.itemMeta}>
                      $ {precioUnitario.toLocaleString('es-AR')}
                      {tieneDescuento ? ` (${porcentajeDescuento}% OFF)` : ''} · máx.{' '}
                      {item.stockDisponible}
                    </div>
                  </div>
                  <div className={styles.controles}>
                    <button
                      type="button"
                      aria-label={`Quitar uno de ${item.nombre}`}
                      className={styles.botonCant}
                      onClick={() =>
                        dispatch(
                          actualizarCantidadCarrito({
                            productoId: item.productoId,
                            cantidad: item.cantidad - 1,
                          }),
                        )
                      }
                    >
                      -
                    </button>
                    <span className={styles.cantidad}>{item.cantidad}</span>
                    <button
                      type="button"
                      aria-label={`Sumar uno de ${item.nombre}`}
                      className={styles.botonCant}
                      disabled={item.cantidad >= item.stockDisponible}
                      onClick={() =>
                        dispatch(
                          actualizarCantidadCarrito({
                            productoId: item.productoId,
                            cantidad: item.cantidad + 1,
                          }),
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className={styles.total}>Total estimado: $ {total.toLocaleString('es-AR')}</p>

          <div className={styles.acciones}>
            <button
              type="button"
              className={styles.botonConfirmar}
              disabled={enviando}
              onClick={() => void handleConfirmar()}
            >
              {enviando ? 'Confirmando...' : 'Confirmar pedido'}
            </button>
            <button
              type="button"
              className={styles.botonVaciar}
              disabled={enviando}
              onClick={() => dispatch(vaciarCarrito())}
            >
              Vaciar
            </button>
          </div>
        </>
      )}

      {ultimoPedidoId && (
        <p role="status" className={styles.exito}>
          Pedido confirmado con código <strong>{ultimoPedidoId}</strong>.
        </p>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </aside>
  );
}
