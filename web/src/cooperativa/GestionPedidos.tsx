import { useEffect } from 'react';
import type { UsuarioSesion } from '../api/client.js';
import {
  cambiarEstadoPedido,
  cargarPedidos,
  type EstadoPedido,
} from '../pedidos/pedidosSlice.js';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import styles from './GestionPedidos.module.css';

export interface GestionPedidosProps {
  usuario: UsuarioSesion;
}

function siguienteEstado(actual: EstadoPedido): EstadoPedido | null {
  if (actual === 'recibido') return 'preparado';
  if (actual === 'preparado') return 'entregado';
  return null;
}

function claseBadgeEstado(estado: EstadoPedido): string {
  if (estado === 'recibido') return styles.badgeRecibido ?? '';
  if (estado === 'preparado') return styles.badgePreparado ?? '';
  return styles.badgeEntregado ?? '';
}

/**
 * Listado de pedidos por rol. Las cooperativas pueden avanzar el estado en orden
 * estricto (`recibido → preparado → entregado`) (RF4).
 */
export function GestionPedidos({ usuario }: GestionPedidosProps) {
  const dispatch = useAppDispatch();
  const { lista, cargando, error } = useAppSelector((state) => state.pedidos);

  useEffect(() => {
    void dispatch(cargarPedidos(usuario));
  }, [dispatch, usuario]);

  return (
    <section aria-label="Pedidos" className={styles.contenedor}>
      {cargando && <p role="status">Cargando pedidos...</p>}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {!cargando && lista.length === 0 ? (
        <p className={styles.vacio}>Todavía no hay pedidos registrados.</p>
      ) : (
        <ul className={styles.lista}>
          {lista.map((pedido) => {
            const proximo = siguienteEstado(pedido.estado);
            return (
              <li key={pedido.id} className={styles.tarjeta}>
                <div className={styles.cabecera}>
                  <strong className={styles.pedidoTitulo}>
                    Pedido {pedido.id} · {pedido.compradorNombre}
                  </strong>
                  <span className={`${styles.badge} ${claseBadgeEstado(pedido.estado)}`}>
                    {pedido.estado}
                  </span>
                </div>
                <div className={styles.detalle}>
                  Total: <strong className={styles.total}>$ {pedido.total.toLocaleString('es-AR')}</strong> ·{' '}
                  {pedido.items.map((i) => `${i.nombreProducto} x${i.cantidad}`).join(', ')}
                </div>
                {usuario.rol === 'cooperativa' && proximo && (
                  <div className={styles.pieTarjeta}>
                    <button
                      type="button"
                      className={styles.botonAccion}
                      onClick={() =>
                        void dispatch(
                          cambiarEstadoPedido({
                            usuario,
                            pedidoId: pedido.id,
                            estado: proximo,
                          }),
                        )
                      }
                    >
                      Marcar como {proximo}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
