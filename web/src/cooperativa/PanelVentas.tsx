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

  const totalPedidosMes = ventas.porMes.reduce((acc, fila) => acc + fila.cantidadPedidos, 0);
  const maxVentaMes = Math.max(1, ...ventas.porMes.map((fila) => fila.totalVentas));

  return (
    <section className={styles.panel} aria-label="Panel de ventas">
      <div className={styles.resumen}>
        <div>
          <div className={styles.resumenLabel}>Total vendido acumulado</div>
          <strong className={styles.resumenValor}>
            $ {ventas.totalGeneral.toLocaleString('es-AR')}
          </strong>
        </div>
        <div className={styles.resumenMeta}>
          <div>
            <span className={styles.metaLabel}>Pedidos contabilizados</span>
            <strong className={styles.metaValor}>{totalPedidosMes}</strong>
          </div>
          <div>
            <span className={styles.metaLabel}>Cooperativa</span>
            <strong className={styles.metaValor}>{usuario.nombre}</strong>
          </div>
        </div>
      </div>

      <div className={styles.tablasGrid}>
        <div className={styles.tarjeta}>
          <div className={styles.tarjetaCabecera}>
            <h3>Ventas por producto</h3>
            <span className={styles.pill}>{ventas.porProducto.length} productos</span>
          </div>
          {ventas.porProducto.length === 0 ? (
            <p className={styles.vacio}>Aún no hay ventas registradas por producto.</p>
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
                    <td className={styles.numerico}>{fila.unidadesVendidas}</td>
                    <td className={styles.numerico}>
                      $ {fila.totalVentas.toLocaleString('es-AR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className={styles.tarjeta}>
          <div className={styles.tarjetaCabecera}>
            <h3>Ventas por mes</h3>
            <span className={styles.pill}>{ventas.porMes.length} meses</span>
          </div>
          {ventas.porMes.length === 0 ? (
            <p className={styles.vacio}>Aún no hay ventas registradas por mes.</p>
          ) : (
            <table className={styles.tabla}>
              <thead>
                <tr>
                  <th>Mes</th>
                  <th>Pedidos</th>
                  <th>Total</th>
                  <th>Proporción</th>
                </tr>
              </thead>
              <tbody>
                {ventas.porMes.map((fila, idx) => {
                  const porcentaje = Math.round((fila.totalVentas / maxVentaMes) * 100);
                  return (
                    <tr key={fila.mes}>
                      <td className={styles.numerico}>{fila.mes}</td>
                      <td className={styles.numerico}>{fila.cantidadPedidos}</td>
                      <td className={styles.numerico}>
                        $ {fila.totalVentas.toLocaleString('es-AR')}
                      </td>
                      <td>
                        <div className={styles.barraTrack} aria-hidden="true">
                          <div
                            className={idx === 0 ? styles.barraRelleno : styles.barraSecundaria}
                            style={{ width: `${porcentaje}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
