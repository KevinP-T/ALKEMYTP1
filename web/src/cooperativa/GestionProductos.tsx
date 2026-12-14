import { useEffect, useState, type FormEvent } from 'react';
import type { UsuarioSesion } from '../api/client.js';
import {
  actualizarProducto,
  cargarProductosGestion,
  crearProducto,
  eliminarProducto,
} from '../catalogo/catalogoSlice.js';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import styles from './GestionProductos.module.css';

export interface GestionProductosProps {
  usuario: UsuarioSesion;
}

/**
 * ABM de productos y stock exclusivo para la cooperativa autenticada (RF2).
 */
export function GestionProductos({ usuario }: GestionProductosProps) {
  const dispatch = useAppDispatch();
  const { gestionItems, error } = useAppSelector((state) => state.catalogo);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');

  const nombreLimpio = nombre.trim();
  const precioNumero = Number(precio);
  const stockNumero = Number(stock);

  const nombreValido = nombreLimpio.length >= 2;
  const precioValido = precio.trim().length > 0 && Number.isFinite(precioNumero) && precioNumero > 0;
  const stockValido = stock.trim().length > 0 && Number.isInteger(stockNumero) && stockNumero >= 0;
  const formularioValido = nombreValido && precioValido && stockValido;

  useEffect(() => {
    void dispatch(cargarProductosGestion(usuario));
  }, [dispatch, usuario]);

  const handleCrear = async (e: FormEvent) => {
    e.preventDefault();
    if (!formularioValido) return;
    const res = await dispatch(
      crearProducto({
        usuario,
        nombre: nombreLimpio,
        precio: precioNumero,
        stock: stockNumero,
      }),
    );
    if (crearProducto.fulfilled.match(res)) {
      setNombre('');
      setPrecio('');
      setStock('');
    }
  };

  return (
    <section className={styles.contenedor} aria-label="ABM de productos">
      <div className={styles.tarjeta}>
        <h3>Nuevo producto</h3>
        <form className={styles.formulario} onSubmit={(e) => void handleCrear(e)}>
          <label className={styles.campo}>
            <span>Nombre</span>
            <input
              type="text"
              className={styles.input}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Dulce de cayote 450g"
              required
            />
          </label>
          <label className={styles.campo}>
            <span>Precio ($)</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              className={styles.input}
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              required
            />
          </label>
          <label className={styles.campo}>
            <span>Stock</span>
            <input
              type="number"
              min="0"
              step="1"
              className={styles.input}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </label>
          <button type="submit" className={styles.botonPrimario} disabled={!formularioValido}>
            Publicar
          </button>
        </form>
      </div>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <ul className={styles.lista}>
        {gestionItems.map((prod) => (
          <li key={prod.id} className={styles.fila}>
            <div>
              <strong>{prod.nombre}</strong>
              <div>
                $ {prod.precio.toLocaleString('es-AR')} · Stock: {prod.stock}
              </div>
            </div>
            <div className={styles.acciones}>
              <button
                type="button"
                className={styles.botonSecundario}
                aria-label={`Disminuir stock de ${prod.nombre}`}
                disabled={prod.stock <= 0}
                onClick={() =>
                  void dispatch(
                    actualizarProducto({ usuario, id: prod.id, stock: Math.max(0, prod.stock - 1) }),
                  )
                }
              >
                -1 stock
              </button>
              <button
                type="button"
                className={styles.botonSecundario}
                aria-label={`Aumentar stock de ${prod.nombre}`}
                onClick={() =>
                  void dispatch(
                    actualizarProducto({ usuario, id: prod.id, stock: prod.stock + 1 }),
                  )
                }
              >
                +1 stock
              </button>
              <button
                type="button"
                className={styles.botonSecundario}
                disabled={prod.stock === 0}
                onClick={() =>
                  void dispatch(actualizarProducto({ usuario, id: prod.id, stock: 0 }))
                }
              >
                Sin stock
              </button>
              <button
                type="button"
                className={styles.botonEliminar}
                onClick={() => void dispatch(eliminarProducto({ usuario, id: prod.id }))}
              >
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
