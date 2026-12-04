import { useState, type FormEvent } from 'react';
import type { RolUsuario } from '../api/client.js';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { iniciarSesion } from './authSlice.js';
import styles from './LoginPanel.module.css';

/**
 * Pantalla de inicio de sesión simple por rol (`cooperativa` o `comprador`) (RF1).
 */
export function LoginPanel() {
  const dispatch = useAppDispatch();
  const { cargando, error } = useAppSelector((state) => state.auth);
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
      <h2 className={styles.titulo}>Ingresá a Feria Andina</h2>
      <p className={styles.subtitulo}>Elegí una cuenta de prueba rápida o ingresá con tus datos.</p>

      <p className={styles.grupoLabel}>Acceso rápido de prueba</p>
      <div className={styles.rapidos}>
        <button
          type="button"
          className={styles.botonRapido}
          disabled={cargando}
          onClick={() =>
            void dispatch(iniciarSesion({ rol: 'cooperativa', email: 'quebrada@feria.local' }))
          }
        >
          <span className={styles.rapidoTitulo}>Entrar como Cooperativa · Manos de la Quebrada</span>
          <span className={styles.rapidoMeta}>Purmamarca · quebrada@feria.local</span>
        </button>
        <button
          type="button"
          className={styles.botonRapido}
          disabled={cargando}
          onClick={() =>
            void dispatch(iniciarSesion({ rol: 'cooperativa', email: 'puna@feria.local' }))
          }
        >
          <span className={styles.rapidoTitulo}>Entrar como Cooperativa · Puna Alta</span>
          <span className={styles.rapidoMeta}>Abra Pampa · puna@feria.local</span>
        </button>
        <button
          type="button"
          className={styles.botonRapidoComprador}
          disabled={cargando}
          onClick={() =>
            void dispatch(
              iniciarSesion({
                rol: 'comprador',
                email: 'ana@example.com',
                nombre: 'Ana Quispe',
              }),
            )
          }
        >
          <span className={styles.rapidoTitulo}>Entrar como Compradora · Ana Quispe</span>
          <span className={styles.rapidoMeta}>Comprador · ana@example.com</span>
        </button>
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
