import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TarjetaProducto } from './TarjetaProducto.js';

describe('TarjetaProducto', () => {
  it('muestra nombre, precio en pesos y stock disponible', () => {
    render(
      <TarjetaProducto
        producto={{
          id: 'prod-1',
          nombre: 'Quinua orgánica 1kg',
          precio: 2500,
          stock: 12,
        }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Quinua orgánica 1kg' })).toBeInTheDocument();
    expect(screen.getByText('$ 2.500')).toBeInTheDocument();
    expect(screen.getByText('Stock: 12')).toBeInTheDocument();
    expect(screen.queryByText('Sin stock')).not.toBeInTheDocument();
  });

  it('muestra "Sin stock" cuando el stock es 0', () => {
    render(
      <TarjetaProducto
        producto={{
          id: 'prod-2',
          nombre: 'Miel de caña 500g',
          precio: 1800,
          stock: 0,
        }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Miel de caña 500g' })).toBeInTheDocument();
    expect(screen.getByText('$ 1.800')).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
  });
});
