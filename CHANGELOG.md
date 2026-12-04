# Changelog

Todos los cambios notables de este proyecto se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/lang/v2.0.0/).

## [1.0.0] - 2026-12-04

### Added
- **RF1:** Login simple por rol (`cooperativa` / `comprador`) en `POST /auth/login`, listado en `GET /cooperativas` y pantalla `LoginPanel`.
- **RF2:** Persistencia unificada en SQLite nativo (`node:sqlite`, `api/src/db/sqlite.ts`) y ABM completo de productos (`POST /productos`, `PATCH /productos/:id`, `DELETE /productos/:id`, `GET /productos/gestion`) con vista `GestionProductos`.
- **RF3:** Carrito de compras en `web/src/carrito/` (`calcularTotal`, `carritoSlice`, `CarritoPanel`) con validación de límite de stock y confirmación contra `POST /pedidos`.
- **RF4:** Flujo estricto de estados `recibido → preparado → entregado` en `PATCH /pedidos/:id/estado`, listado filtrado por dueño en `GET /pedidos` y vista `GestionPedidos`.
- **RF5:** Panel de ventas por producto y por mes (`GET /ventas` con SQL `SUM`/`GROUP BY` y `PanelVentas` responsive).
- **Documentación final:** `docs/plan.md`, `docs/bitacora.md`, `docs/impacto.md` y `docs/cheatsheet.md`.

### Changed
- Pipeline CI (`.github/workflows/ci.yml`) actualizado para ejecutarse también en `push` a `main` y validar `vite build` en `web/`.

## [0.2.0] - 2026-12-02

### Added
- Backend `api/`: endpoints `GET /productos`, `POST /pedidos` y `GET /pedidos/:id` con tests unitarios, Supertest, cobertura y ESLint.
- Frontend `web/`: módulo de catálogo con Redux Toolkit (`catalogoSlice`, `Catalogo`, `TarjetaProducto`) y Testing Library.
- Documentación y automatización: `.agents/skills/`, `.agents/commands/describir-pr.md`, `docs/api-pedidos.md`, `docs/openapi.yaml`, `.env.example` y CI en PRs.

### Changed
- Refactorizado `api/src/services/pedidos.service.ts` (`redondearMoneda`, `validarCooperativaActiva`, `procesarItemPedido`).

### Security
- Corregida vulnerabilidad OWASP A01:2025 (IDOR) en `GET /pedidos/:id`.

## [0.1.0] - 2026-12-01

### Added
- Estructura inicial del monorepo (`web/`, `api/`, `.gitignore`), `AGENTS.md`, `.github/copilot-instructions.md` y `docs/comparativa-m1.md`.
