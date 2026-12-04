# Feria Andina · Interfaz Visual en Stitch (`MVP-Stitch`)

Este directorio contiene la especificación visual y los artefactos exportados desde **Google Stitch** para el MVP de **Feria Andina** (RF1–RF5).

## Proyecto y Design System en Stitch
- **Proyecto:** `Feria Andina · MVP Regional Marketplace` (`projects/10220951795355977993`)
- **Design System:** `Feria Andina` (`assets/d83c5308081441f18c49ce5df69b13fa`)
- **Especificación completa de tokens:** [`DESIGN.md`](./DESIGN.md)

## Pantallas generadas
| Pantalla | ID en Stitch | HTML exportado | Captura |
|---|---|---|---|
| Catálogo y armado de pedido (Comprador) | `708782eb5dcc45849806d99d989f5176` | [`01-catalogo-y-pedido.html`](./html/01-catalogo-y-pedido.html) | [`01-catalogo-y-pedido.png`](./screenshots/01-catalogo-y-pedido.png) |
| Inicio de sesión por rol (RF1) | `fefd1694d5a94e72862cb0ebb0b08488` | [`02-inicio-de-sesion.html`](./html/02-inicio-de-sesion.html) | [`02-inicio-de-sesion.png`](./screenshots/02-inicio-de-sesion.png) |
| Panel de Cooperativa: Productos y Pedidos (RF2/RF4) | `8d69035e6bf34d26a24b87f5e02b1610` | [`03-cooperativa-productos-y-pedidos.html`](./html/03-cooperativa-productos-y-pedidos.html) | [`03-cooperativa-productos-y-pedidos.png`](./screenshots/03-cooperativa-productos-y-pedidos.png) |
| Panel de ventas de Cooperativa (RF5) | `7b66cdf3f8fb40cf82e9919c08ed28cb` | [`04-cooperativa-panel-de-ventas.html`](./html/04-cooperativa-panel-de-ventas.html) | [`04-cooperativa-panel-de-ventas.png`](./screenshots/04-cooperativa-panel-de-ventas.png) |

## Aplicación en el frontend (`web/`)
La interfaz React en `web/` adopta el sistema de diseño **Feria Andina** (paleta alabastro `#FBF8F3`, verde cardón `#1E5B45`, acento terracota `#C4512D`, guarda textil andina en el header, tipografía `Plus Jakarta Sans` + `Inter` con `tabular-nums`, tarjetas limpias y tablas de ventas con barras de proporción) manteniendo intacto el contrato con la API y los tests de Vitest.
