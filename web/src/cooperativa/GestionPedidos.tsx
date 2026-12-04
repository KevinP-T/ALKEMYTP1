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
    <section aria-label="Pedidos">
      {cargando && <p role="status">Cargando pedidos...</p>}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {!cargando && lista.length === 0 ? (
        <p>Todavía no hay pedidos registrados.</p>
      ) : (
        <ul className={styles.lista}>
          {lista.map((pedido) => {
            const proximo = siguienteEstado(pedido.estado);
            return (
              <li key={pedido.id} className={styles.tarjeta}>
                <div className={styles.cabecera}>
                  <strong>
                    Pedido {pedido.id} · {pedido.compradorNombre}
                  </strong>
                  <span className={styles.badge}>{pedido.estado}</span>
                </div>
                <div>
                  Total: <strong>$ {pedido.total.toLocaleString('es-AR')}</strong> ·{' '}
                  {pedido.items.map((i) => `${i.nombreProducto} x${i.cantidad}`).join(', ')}
                </div>
                {usuario.rol === 'cooperativa' && proximo && (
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
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
