import { useEffect } from 'react';
import type { UsuarioSesion } from '../api/client.js';
import { cargarVentas } from '../pedidos/pedidosSlice.js';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import styles from './PanelVentas.module.css';

export interface PanelVentasProps {
  usuario: UsuarioSesion;
}

/**
 * Panel de métricas de ventas agrupadas por producto y por mes para la cooperativa (RF5).
 */
export function PanelVentas({ usuario }: PanelVentasProps) {
  const dispatch = useAppDispatch();
  const ventas = useAppSelector((state) => state.pedidos.ventas);

  useEffect(() => {
    void dispatch(cargarVentas(usuario));
  }, [dispatch, usuario]);

  if (!ventas) {
    return <p role="status">Cargando panel de ventas...</p>;
  }

  return (
    <section className={styles.panel} aria-label="Panel de ventas">
      <div className={styles.resumen}>
        <div>Total vendido acumulado</div>
        <strong>$ {ventas.totalGeneral.toLocaleString('es-AR')}</strong>
      </div>

      <div className={styles.tarjeta}>
        <h3>Ventas por producto</h3>
        {ventas.porProducto.length === 0 ? (
          <p>Aún no hay ventas registradas por producto.</p>
        ) : (
          <table className={styles.tabla}>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Unidades</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {ventas.porProducto.map((fila) => (
                <tr key={fila.productoId}>
                  <td>{fila.nombreProducto}</td>
                  <td>{fila.unidadesVendidas}</td>
                  <td>$ {fila.totalVentas.toLocaleString('es-AR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className={styles.tarjeta}>
        <h3>Ventas por mes</h3>
        {ventas.porMes.length === 0 ? (
          <p>Aún no hay ventas registradas por mes.</p>
        ) : (
          <table className={styles.tabla}>
            <thead>
              <tr>
                <th>Mes</th>
                <th>Pedidos</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {ventas.porMes.map((fila) => (
                <tr key={fila.mes}>
                  <td>{fila.mes}</td>
                  <td>{fila.cantidadPedidos}</td>
                  <td>$ {fila.totalVentas.toLocaleString('es-AR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
