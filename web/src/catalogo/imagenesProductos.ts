/**
 * Mapa explícito entre los IDs de productos del catálogo y las imágenes de mockup en `public/images/`.
 */
export const IMAGEN_POR_PRODUCTO: Readonly<Record<string, string>> = {
  'prod-1': '/images/quinua-organica.png',
  'prod-6': '/images/quinua-organica.png',
  'prod-22': '/images/quinua-organica.png',
  'prod-2': '/images/miel-y-dulces.png',
  'prod-5': '/images/miel-y-dulces.png',
  'prod-15': '/images/miel-y-dulces.png',
  'prod-23': '/images/miel-y-dulces.png',
  'prod-3': '/images/harina-algarroba.png',
  'prod-9': '/images/harina-algarroba.png',
  'prod-10': '/images/harina-algarroba.png',
  'prod-12': '/images/harina-algarroba.png',
  'prod-4': '/images/papines-andinos.png',
  'prod-24': '/images/papines-andinos.png',
  'prod-7': '/images/especias-y-sal.png',
  'prod-8': '/images/especias-y-sal.png',
  'prod-13': '/images/especias-y-sal.png',
  'prod-18': '/images/tejidos-andinos.png',
  'prod-19': '/images/tejidos-andinos.png',
  'prod-20': '/images/tejidos-andinos.png',
  'prod-21': '/images/tejidos-andinos.png',
  'prod-11': '/images/infusiones-y-hierbas.png',
  'prod-25': '/images/infusiones-y-hierbas.png',
  'prod-14': '/images/frutos-y-aceite.png',
  'prod-16': '/images/frutos-y-aceite.png',
  'prod-17': '/images/frutos-y-aceite.png',
};

/**
 * Devuelve la ruta pública de la imagen asociada al producto, o `undefined` si no tiene imagen asignada.
 */
export function obtenerImagenProducto(productoId: string): string | undefined {
  return IMAGEN_POR_PRODUCTO[productoId];
}
