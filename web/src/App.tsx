import { useEffect, useState } from 'react';
import {
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useParams,
} from 'react-router-dom';
import type { UsuarioSesion } from './api/client.js';
import { cerrarSesion } from './auth/authSlice.js';
import { LoginPanel } from './auth/LoginPanel.js';
import { CarritoPanel } from './carrito/CarritoPanel.js';
import { agregarProductoAlCarrito } from './carrito/carritoSlice.js';
import { Catalogo } from './catalogo/Catalogo.js';
import type { CooperativaInfo, EstadoCarga } from './catalogo/catalogo.types.js';
import { cargarCooperativas } from './catalogo/catalogoSlice.js';
import { GestionPedidos } from './cooperativa/GestionPedidos.js';
import { GestionProductos } from './cooperativa/GestionProductos.js';
import { PanelVentas } from './cooperativa/PanelVentas.js';
import { useAppDispatch, useAppSelector } from './store/hooks.js';
import styles from './App.module.css';

function rutaInicioPorRol(usuario: UsuarioSesion | null, primeraCoopId: string | undefined): string {
  if (!usuario) return '/login';
  if (usuario.rol === 'comprador') {
    return primeraCoopId ? `/comprador/catalogo/${primeraCoopId}` : '/comprador/catalogo';
  }
  if (!usuario.cooperativaId) return '/login';
  return `/cooperativa/${usuario.cooperativaId}/productos`;
}

function claseTab({ isActive }: { isActive: boolean }): string {
  return (isActive ? styles.tabActiva : styles.tab) ?? '';
}

interface RedireccionCatalogoInicialProps {
  cooperativas: CooperativaInfo[];
  cooperativasEstado: EstadoCarga;
  cooperativasError: string | null;
  ultimaCoopId: string | null;
}

function RedireccionCatalogoInicial({
  cooperativas,
  cooperativasEstado,
  cooperativasError,
  ultimaCoopId,
}: RedireccionCatalogoInicialProps) {
  if (cooperativasEstado === 'idle' || cooperativasEstado === 'loading') {
    return <p role="status">Cargando cooperativas...</p>;
  }
  if (cooperativasEstado === 'failed') {
    return <p role="alert">{cooperativasError}</p>;
  }
  const destino = ultimaCoopId ?? cooperativas[0]?.id;
  if (!destino) {
    return <p>No hay cooperativas disponibles.</p>;
  }
  return <Navigate to={`/comprador/catalogo/${destino}`} replace />;
}

interface LayoutCompradorProps {
  usuario: UsuarioSesion | null;
  ultimaCoopId: string | null;
  primeraCoopId: string | undefined;
}

function LayoutComprador({ usuario, ultimaCoopId, primeraCoopId }: LayoutCompradorProps) {
  if (!usuario || usuario.rol !== 'comprador') {
    return <Navigate to={rutaInicioPorRol(usuario, primeraCoopId)} replace />;
  }

  const rutaCatalogo = ultimaCoopId ? `/comprador/catalogo/${ultimaCoopId}` : '/comprador/catalogo';

  return (
    <>
      <nav className={styles.tabs} aria-label="Navegación comprador">
        <NavLink to={rutaCatalogo} className={claseTab}>
          Catálogo y pedido
        </NavLink>
        <NavLink to="/comprador/pedidos" className={claseTab}>
          Mis pedidos
        </NavLink>
      </nav>
      <Outlet />
    </>
  );
}

interface VistaCatalogoCompradorProps {
  usuario: UsuarioSesion;
  cooperativas: CooperativaInfo[];
  cooperativasEstado: EstadoCarga;
  cooperativasError: string | null;
  onCoopChange: (cooperativaId: string) => void;
}

function VistaCatalogoComprador({
  usuario,
  cooperativas,
  cooperativasEstado,
  cooperativasError,
  onCoopChange,
}: VistaCatalogoCompradorProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { cooperativaId } = useParams<{ cooperativaId: string }>();

  const cooperativaActual = cooperativaId
    ? cooperativas.find((c) => c.id === cooperativaId)
    : undefined;

  useEffect(() => {
    if (cooperativaActual) {
      onCoopChange(cooperativaActual.id);
    }
  }, [cooperativaActual, onCoopChange]);

  if (!cooperativaId) {
    return <Navigate to="/comprador/catalogo" replace />;
  }

  if (cooperativasEstado === 'idle' || cooperativasEstado === 'loading') {
    return <p role="status">Cargando cooperativas...</p>;
  }

  if (cooperativasEstado === 'failed') {
    return <p role="alert">{cooperativasError}</p>;
  }

  if (!cooperativaActual) {
    return <p role="alert">No se encontró la cooperativa solicitada.</p>;
  }

  return (
    <>
      <div className={styles.selectorCoop}>
        <div className={styles.selectorControl}>
          <label htmlFor="select-cooperativa" className={styles.selectorLabel}>
            Cooperativa:
          </label>
          <select
            id="select-cooperativa"
            className={styles.select}
            value={cooperativaActual.id}
            onChange={(e) => navigate(`/comprador/catalogo/${e.target.value}`)}
          >
            {cooperativas.map((coop) => (
              <option key={coop.id} value={coop.id}>
                {coop.nombre} ({coop.localidad})
              </option>
            ))}
          </select>
        </div>
        <span className={styles.localidadPill}>{cooperativaActual.localidad} · Comercio justo</span>
      </div>

      <div className={styles.gridComprador}>
        <Catalogo
          cooperativaId={cooperativaActual.id}
          onAgregarAlCarrito={(producto) =>
            dispatch(agregarProductoAlCarrito({ cooperativaId: cooperativaActual.id, producto }))
          }
        />
        <CarritoPanel usuario={usuario} cooperativaSeleccionada={cooperativaActual.id} />
      </div>
    </>
  );
}

interface LayoutCooperativaProps {
  usuario: UsuarioSesion | null;
  primeraCoopId: string | undefined;
}

function LayoutCooperativa({ usuario, primeraCoopId }: LayoutCooperativaProps) {
  const { cooperativaId } = useParams<{ cooperativaId: string }>();

  if (!usuario || usuario.rol !== 'cooperativa' || !usuario.cooperativaId) {
    return <Navigate to={rutaInicioPorRol(usuario, primeraCoopId)} replace />;
  }

  if (cooperativaId !== usuario.cooperativaId) {
    return <Navigate to={`/cooperativa/${usuario.cooperativaId}/productos`} replace />;
  }

  return (
    <>
      <div className={styles.coopCabecera}>
        <div>
          <span className={styles.eyebrow}>Gestión de cooperativa</span>
          <h2 className={styles.coopTitulo}>Panel de Cooperativa</h2>
        </div>
        <nav className={styles.tabs} aria-label="Navegación cooperativa">
          <NavLink to={`/cooperativa/${usuario.cooperativaId}/productos`} className={claseTab}>
            Productos (ABM)
          </NavLink>
          <NavLink to={`/cooperativa/${usuario.cooperativaId}/pedidos`} className={claseTab}>
            Pedidos recibidos
          </NavLink>
          <NavLink to={`/cooperativa/${usuario.cooperativaId}/ventas`} className={claseTab}>
            Panel de ventas
          </NavLink>
        </nav>
      </div>
      <Outlet />
    </>
  );
}

export function App() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const usuario = useAppSelector((state) => state.auth.usuario);
  const { cooperativas, cooperativasEstado, cooperativasError } = useAppSelector(
    (state) => state.catalogo,
  );
  const [ultimaCoopId, setUltimaCoopId] = useState<string | null>(null);

  useEffect(() => {
    void dispatch(cargarCooperativas());
  }, [dispatch]);

  const primeraCoopId = cooperativas[0]?.id;

  const handleSalir = () => {
    dispatch(cerrarSesion());
    void navigate('/login', { replace: true });
  };

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.marcaGrupo}>
            <div className={styles.marcaIcono} aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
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
              <button type="button" className={styles.botonSalir} onClick={handleSalir}>
                Salir
              </button>
            </div>
          )}
        </div>
        <div className={styles.guardaAndina} aria-hidden="true" />
      </header>

      <main className={styles.main}>
        <Routes>
          <Route
            path="/login"
            element={
              usuario ? (
                <Navigate to={rutaInicioPorRol(usuario, primeraCoopId)} replace />
              ) : (
                <LoginPanel />
              )
            }
          />

          <Route
            path="/comprador"
            element={
              <LayoutComprador
                usuario={usuario}
                ultimaCoopId={ultimaCoopId}
                primeraCoopId={primeraCoopId}
              />
            }
          >
            <Route
              index
              element={
                <RedireccionCatalogoInicial
                  cooperativas={cooperativas}
                  cooperativasEstado={cooperativasEstado}
                  cooperativasError={cooperativasError}
                  ultimaCoopId={ultimaCoopId}
                />
              }
            />
            <Route
              path="catalogo"
              element={
                <RedireccionCatalogoInicial
                  cooperativas={cooperativas}
                  cooperativasEstado={cooperativasEstado}
                  cooperativasError={cooperativasError}
                  ultimaCoopId={ultimaCoopId}
                />
              }
            />
            <Route
              path="catalogo/:cooperativaId"
              element={
                usuario ? (
                  <VistaCatalogoComprador
                    usuario={usuario}
                    cooperativas={cooperativas}
                    cooperativasEstado={cooperativasEstado}
                    cooperativasError={cooperativasError}
                    onCoopChange={setUltimaCoopId}
                  />
                ) : null
              }
            />
            <Route path="pedidos" element={usuario ? <GestionPedidos usuario={usuario} /> : null} />
          </Route>

          <Route
            path="/cooperativa/:cooperativaId"
            element={<LayoutCooperativa usuario={usuario} primeraCoopId={primeraCoopId} />}
          >
            <Route index element={<Navigate to="productos" replace />} />
            <Route
              path="productos"
              element={usuario ? <GestionProductos usuario={usuario} /> : null}
            />
            <Route path="pedidos" element={usuario ? <GestionPedidos usuario={usuario} /> : null} />
            <Route path="ventas" element={usuario ? <PanelVentas usuario={usuario} /> : null} />
          </Route>

          <Route path="/" element={<Navigate to={rutaInicioPorRol(usuario, primeraCoopId)} replace />} />
          <Route path="*" element={<Navigate to={rutaInicioPorRol(usuario, primeraCoopId)} replace />} />
        </Routes>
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
