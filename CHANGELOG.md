# Changelog

Todos los cambios notables de este proyecto se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/lang/v2.0.0/).

## [0.2.0] - 2026-12-02

### Added
- Backend `api/`: endpoint `GET /productos` con filtro obligatorio por `cooperativaId`, paginación de a 20, SQL parametrizado y tests con Supertest.
- Backend `api/`: endpoints `POST /pedidos` y `GET /pedidos/:id` con validación manual en TypeScript puro, cálculo de totales/descuentos, control de stock y tests unitarios y de integración con cobertura (`@vitest/coverage-v8`).
- Frontend `web/`: módulo de catálogo con Redux Toolkit (`catalogoSlice`, `createAsyncThunk`), hooks tipados (`useAppDispatch`, `useAppSelector`), componentes `Catalogo` y `TarjetaProducto` con CSS Modules y tests con Testing Library.
- Documentación y automatización: `.agents/skills/`, `.agents/commands/describir-pr.md`, `docs/api-pedidos.md`, `docs/openapi.yaml`, `.env.example`, ESLint (`lint` y `check`) y workflow de GitHub Actions (`.github/workflows/ci.yml`).

### Changed
- Refactorizado `api/src/services/pedidos.service.ts` extrayendo `redondearMoneda`, `validarCooperativaActiva` y `procesarItemPedido` para reducir acoplamiento y duplicación.

### Security
- Corregida vulnerabilidad de control de acceso (OWASP Top 10:2025 A01 / IDOR) en `GET /pedidos/:id` exigiendo identidad del solicitante (`x-usuario-email` o `x-cooperativa-id`) y verificando pertenencia al pedido (`401`/`403`).

## [0.1.0] - 2026-12-01

### Added
- Estructura inicial del monorepo (`web/`, `api/`, `.gitignore`), reglas para asistentes de IA (`AGENTS.md`, `.github/copilot-instructions.md`) y comparativa inicial en `docs/comparativa-m1.md`.
