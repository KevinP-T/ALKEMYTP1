import { useState, type FormEvent } from 'react';
import type { RolUsuario } from '../api/client.js';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { iniciarSesion } from './authSlice.js';
import styles from './LoginPanel.module.css';

interface CuentaRapidaComprador {
  nombre: string;
  email: string;
}

const COMPRADORES_DEMO: CuentaRapidaComprador[] = [
  { nombre: 'Ana Quispe', email: 'ana@example.com' },
  { nombre: 'Lucas Mamani', email: 'lucas@example.com' },
  { nombre: 'Valeria Condorí', email: 'valeria@example.com' },
];

/**
 * Pantalla de inicio de sesión simple por rol (`cooperativa` o `comprador`) (RF1).
 */
export function LoginPanel() {
  const dispatch = useAppDispatch();
  const { cargando, error } = useAppSelector((state) => state.auth);
  const { cooperativas, cooperativasEstado, cooperativasError } = useAppSelector(
    (state) => state.catalogo,
  );
  const [rol, setRol] = useState<RolUsuario>('comprador');
  const [email, setEmail] = useState('');
  const [nombre, setNombre] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void dispatch(
      iniciarSesion({
        rol,
        email,
        nombre: rol === 'comprador' ? nombre : undefined,
      }),
    );
  };

  return (
    <section className={styles.panel} aria-label="Ingreso a Feria Andina">
      <img
        src="/images/hero-feria-andina.png"
        alt="Feria Andina · Mercado de cooperativas regionales"
        className={styles.heroImagen}
      />
      <h2 className={styles.titulo}>Ingresá a Feria Andina</h2>
      <p className={styles.subtitulo}>Elegí una cuenta de prueba rápida o ingresá con tus datos.</p>

      <p className={styles.grupoLabel}>Cooperativas regionales</p>
      {cooperativasEstado === 'idle' || cooperativasEstado === 'loading' ? (
        <p role="status" className={styles.subtitulo}>
          Cargando cooperativas...
        </p>
      ) : cooperativasEstado === 'failed' ? (
        <p role="alert" className={styles.error}>
          {cooperativasError}
        </p>
      ) : cooperativas.length === 0 ? (
        <p className={styles.subtitulo}>No hay cooperativas disponibles.</p>
      ) : (
        <div className={styles.rapidos}>
          {cooperativas.map((coop) => (
            <button
              key={coop.email}
              type="button"
              className={styles.botonRapido}
              disabled={cargando}
              onClick={() => void dispatch(iniciarSesion({ rol: 'cooperativa', email: coop.email }))}
            >
              <span className={styles.rapidoTitulo}>Entrar como Cooperativa · {coop.nombre}</span>
              <span className={styles.rapidoMeta}>
                {coop.localidad} · {coop.email}
              </span>
            </button>
          ))}
        </div>
      )}

      <p className={styles.grupoLabel}>Compradores</p>
      <div className={styles.rapidosCompradores}>
        {COMPRADORES_DEMO.map((comp) => (
          <button
            key={comp.email}
            type="button"
            className={styles.botonRapidoComprador}
            disabled={cargando}
            onClick={() =>
              void dispatch(
                iniciarSesion({
                  rol: 'comprador',
                  email: comp.email,
                  nombre: comp.nombre,
                }),
              )
            }
          >
            <span className={styles.rapidoTitulo}>{comp.nombre}</span>
            <span className={styles.rapidoMeta}>Comprador · {comp.email}</span>
          </button>
        ))}
      </div>

      <div className={styles.separador}>
        <span>o ingresá manualmente</span>
      </div>

      <form className={styles.formulario} onSubmit={handleSubmit}>
        <label className={styles.campo}>
          <span>Rol</span>
          <select
            className={styles.input}
            value={rol}
            onChange={(e) => setRol(e.target.value as RolUsuario)}
          >
            <option value="comprador">Comprador</option>
            <option value="cooperativa">Cooperativa</option>
          </select>
        </label>

        <label className={styles.campo}>
          <span>Email</span>
          <input
            type="email"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={rol === 'cooperativa' ? 'quebrada@feria.local' : 'tu@email.com'}
            required
          />
        </label>

        {rol === 'comprador' && (
          <label className={styles.campo}>
            <span>Nombre</span>
            <input
              type="text"
              className={styles.input}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre"
              required
            />
          </label>
        )}

        <button type="submit" className={styles.botonPrincipal} disabled={cargando}>
          {cargando ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </section>
  );
}
