import { useEffect, useState } from 'react';
import { cerrarSesion } from './auth/authSlice.js';
import { LoginPanel } from './auth/LoginPanel.js';
import { CarritoPanel } from './carrito/CarritoPanel.js';
import { agregarProductoAlCarrito } from './carrito/carritoSlice.js';
import { Catalogo } from './catalogo/Catalogo.js';
import { cargarCooperativas } from './catalogo/catalogoSlice.js';
import { GestionPedidos } from './cooperativa/GestionPedidos.js';
import { GestionProductos } from './cooperativa/GestionProductos.js';
import { PanelVentas } from './cooperativa/PanelVentas.js';
import { useAppDispatch, useAppSelector } from './store/hooks.js';
import styles from './App.module.css';

type TabComprador = 'catalogo' | 'pedidos';
type TabCooperativa = 'productos' | 'pedidos' | 'ventas';

export function App() {
  const dispatch = useAppDispatch();
  const usuario = useAppSelector((state) => state.auth.usuario);
  const cooperativas = useAppSelector((state) => state.catalogo.cooperativas);

  const [cooperativaId, setCooperativaId] = useState('coop-1');
  const [tabComprador, setTabComprador] = useState<TabComprador>('catalogo');
  const [tabCoop, setTabCoop] = useState<TabCooperativa>('productos');

  useEffect(() => {
    void dispatch(cargarCooperativas());
  }, [dispatch]);

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <h1 className={styles.marca}>Feria Andina</h1>
          {usuario && (
            <div className={styles.usuarioBar}>
              <span>
                {usuario.nombre} ({usuario.rol})
              </span>
              <button
                type="button"
                className={styles.botonSalir}
                onClick={() => dispatch(cerrarSesion())}
              >
                Salir
              </button>
            </div>
          )}
        </div>
      </header>

      <main className={styles.main}>
        {!usuario ? (
          <LoginPanel />
        ) : usuario.rol === 'comprador' ? (
          <>
            <nav className={styles.tabs} aria-label="Navegación comprador">
              <button
                type="button"
                className={tabComprador === 'catalogo' ? styles.tabActiva : styles.tab}
                onClick={() => setTabComprador('catalogo')}
              >
                Catálogo y pedido
              </button>
              <button
                type="button"
                className={tabComprador === 'pedidos' ? styles.tabActiva : styles.tab}
                onClick={() => setTabComprador('pedidos')}
              >
                Mis pedidos
              </button>
            </nav>

            {tabComprador === 'catalogo' ? (
              <>
                <div className={styles.selectorCoop}>
                  <label htmlFor="select-cooperativa">Cooperativa:</label>
                  <select
                    id="select-cooperativa"
                    className={styles.select}
                    value={cooperativaId}
                    onChange={(e) => setCooperativaId(e.target.value)}
                  >
                    {(cooperativas.length > 0
                      ? cooperativas
                      : [{ id: 'coop-1', nombre: 'Manos de la Quebrada', localidad: 'Purmamarca' }]
                    ).map((coop) => (
                      <option key={coop.id} value={coop.id}>
                        {coop.nombre} ({coop.localidad})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.gridComprador}>
                  <Catalogo
                    cooperativaId={cooperativaId}
                    onAgregarAlCarrito={(producto) =>
                      dispatch(agregarProductoAlCarrito({ cooperativaId, producto }))
                    }
                  />
                  <CarritoPanel usuario={usuario} cooperativaSeleccionada={cooperativaId} />
                </div>
              </>
            ) : (
              <GestionPedidos usuario={usuario} />
            )}
          </>
        ) : (
          <>
            <nav className={styles.tabs} aria-label="Navegación cooperativa">
              <button
                type="button"
                className={tabCoop === 'productos' ? styles.tabActiva : styles.tab}
                onClick={() => setTabCoop('productos')}
              >
                Productos (ABM)
              </button>
              <button
                type="button"
                className={tabCoop === 'pedidos' ? styles.tabActiva : styles.tab}
                onClick={() => setTabCoop('pedidos')}
              >
                Pedidos recibidos
              </button>
              <button
                type="button"
                className={tabCoop === 'ventas' ? styles.tabActiva : styles.tab}
                onClick={() => setTabCoop('ventas')}
              >
                Panel de ventas
              </button>
            </nav>

            {tabCoop === 'productos' && <GestionProductos usuario={usuario} />}
            {tabCoop === 'pedidos' && <GestionPedidos usuario={usuario} />}
            {tabCoop === 'ventas' && <PanelVentas usuario={usuario} />}
          </>
        )}
      </main>
    </div>
  );
}
