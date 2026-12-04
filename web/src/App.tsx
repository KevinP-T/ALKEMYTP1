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

  const listaCooperativas =
    cooperativas.length > 0
      ? cooperativas
      : [
          { id: 'coop-1', nombre: 'Manos de la Quebrada', localidad: 'Purmamarca' },
          { id: 'coop-2', nombre: 'Puna Alta', localidad: 'Abra Pampa' },
          { id: 'coop-3', nombre: 'Valles Calchaquíes', localidad: 'Cafayate' },
          { id: 'coop-4', nombre: 'Tejidos del Cardón', localidad: 'Cachi' },
          { id: 'coop-5', nombre: 'Sabores de Yavi', localidad: 'La Quiaca' },
        ];
  const cooperativaActual =
    listaCooperativas.find((c) => c.id === cooperativaId) ?? listaCooperativas[0];

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.marcaGrupo}>
            <div className={styles.marcaIcono} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 19h18" />
                <path d="m5 19 5.5-9 3.5 5 2.5-3.5L20 19" />
                <circle cx="17" cy="7" r="2" />
              </svg>
            </div>
            <div>
              <h1 className={styles.marca}>Feria Andina</h1>
              <p className={styles.subtituloMarca}>Mercado de cooperativas regionales</p>
            </div>
          </div>

          {usuario && (
            <div className={styles.usuarioBar}>
              <span className={styles.usuarioBadge}>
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
        <div className={styles.guardaAndina} aria-hidden="true" />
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
                  <div className={styles.selectorControl}>
                    <label htmlFor="select-cooperativa" className={styles.selectorLabel}>
                      Cooperativa:
                    </label>
                    <select
                      id="select-cooperativa"
                      className={styles.select}
                      value={cooperativaId}
                      onChange={(e) => setCooperativaId(e.target.value)}
                    >
                      {listaCooperativas.map((coop) => (
                        <option key={coop.id} value={coop.id}>
                          {coop.nombre} ({coop.localidad})
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className={styles.localidadPill}>
                    {cooperativaActual?.localidad ?? 'Purmamarca'} · Comercio justo
                  </span>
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
            <div className={styles.coopCabecera}>
              <div>
                <span className={styles.eyebrow}>Gestión de cooperativa</span>
                <h2 className={styles.coopTitulo}>Panel de Cooperativa</h2>
              </div>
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
            </div>

            {tabCoop === 'productos' && <GestionProductos usuario={usuario} />}
            {tabCoop === 'pedidos' && <GestionPedidos usuario={usuario} />}
            {tabCoop === 'ventas' && <PanelVentas usuario={usuario} />}
          </>
        )}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>© 2025 Feria Andina · Comercio Justo Regional</span>
          <span>Cardón Software</span>
        </div>
      </footer>
    </div>
  );
}
