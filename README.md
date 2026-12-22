# Feria Andina · Cardón Software

MVP para gestión de catálogo, pedidos y ventas de cooperativas regionales (RF1–RF5).

## Stack tecnológico
- **Runtime, lenguaje y calidad:** Node.js 24 (`npm` 10+), TypeScript `5.8` en modo `strict` (ESM), ESLint `10` y `typescript-eslint` `8`.
- **Backend (`api/`):**
  - `express` `5.1` (API HTTP por capas)
  - `jose` `6.3` (firma y verificación de tokens JWT `HS256`)
  - `node:sqlite` (SQLite integrado con consultas parametrizadas)
  - `tsx` `4.23` (ejecución y watch en desarrollo)
  - Pruebas: `vitest` `5.1`, `@vitest/coverage-v8` y `supertest` `7.1`
- **Frontend (`web/`):**
  - `react` `19.1` y `react-dom` `19.1`
  - `@reduxjs/toolkit` `2.7` y `react-redux` `9.2`
  - `react-router-dom` `7.18`
  - `vite` `7.3`, `@vitejs/plugin-react` `5.2` y CSS Modules con variables CSS
  - Pruebas: `vitest` `5.1`, `@testing-library/react` `16.3`, `@testing-library/jest-dom` `6.6` y `jsdom` `26.1`
- **Diseño, contratos y CI:** Google Stitch (`docs/stitch/`), OpenAPI 3.0 (`docs/openapi.yaml`) y GitHub Actions (`.github/workflows/ci.yml` en `main` y `desarrollo`).

## Estructura del repositorio
```text
feria-andina/
├── .agents/
│   ├── commands/              # Comandos personalizados (/describir-pr)
│   └── skills/                # bitacora-issue, commits-granulares, debug-error, describir-pr, nuevo-endpoint, refactor-seguro, revisar-pr
├── .github/
│   ├── workflows/ci.yml       # Pipeline de CI (API y Web en push/PR a main y desarrollo)
│   └── copilot-instructions.md
├── api/
│   ├── src/                   # app.ts, server.ts, auth/, controllers/, db/, errors/, middlewares/, repositories/, routes/, services/, types/, validators/
│   ├── tests/                 # Pruebas Vitest + Supertest (rf1–rf5, auth-bearer, token, arranque-entorno) y helpers/
│   ├── AGENTS.md
│   ├── README.md
│   ├── eslint.config.js
│   ├── package.json
│   └── tsconfig.json
├── web/
│   ├── public/images/         # Recursos gráficos del catálogo y hero
│   ├── src/                   # App.tsx, main.tsx, api/, auth/, carrito/, catalogo/, cooperativa/, pedidos/, store/, test/, types/
│   ├── tests/                 # Pruebas Vitest + Testing Library (rf1–rf5, auth) y helpers/
│   ├── AGENTS.md
│   ├── README.md
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── vitest.config.ts
├── docs/
│   ├── stitch/                # Prototipos HTML, capturas y DESIGN.md
│   ├── api-pedidos.md         # Contrato de pedidos y arquitectura
│   ├── openapi.yaml           # Especificación OpenAPI 3.0
│   ├── bitacora*.md           # Bitácora general, por hitos y por issue
│   └── plan.md / impacto.md / cheatsheet.md / comparativa-m1.md
├── .env.example
├── .gitignore
├── AGENTS.md
├── CHANGELOG.md
└── README.md
```

## Instalación y puesta en marcha en limpio

1. Clonar el repositorio y entrar a la carpeta:
   ```bash
   git clone https://github.com/KevinP-T/ALKEMYTP1.git
   cd ALKEMYTP1
   ```
2. Configurar `AUTH_SECRET` para firmar los tokens del login. Si no se define en el entorno del proceso, copiar la plantilla a `.env` en la raíz (nunca subir `.env` ni `*.db`):
   ```bash
   cp .env.example .env
   ```
   Reemplazar `EJEMPLO_NO_USAR` en ese `.env` por una clave aleatoria de al menos 32 bytes. Para generar una clave de 32 bytes representada en hexadecimal:
   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```
   Los comandos `npm run dev` y `npm start` de la API cargan el `.env` de la raíz (`../.env` desde `api/`). Las variables ya definidas en el entorno tienen prioridad. Reiniciar la API después de cambiar el archivo. `.env.example` es una plantilla y no se carga directamente.
3. Instalar dependencias en `api/` y `web/` (no hay `package.json` en la raíz):
   ```bash
   cd api && npm ci
   cd ../web && npm ci
   ```
4. Levantar ambos servidores en dos terminales para usar la app completa (`http://localhost:5173`):
   ```bash
   # Terminal 1 (API en http://localhost:3000)
   cd api && npm run dev

   # Terminal 2 (Frontend Vite con proxy hacia :3000)
   cd web && npm run dev
   ```
   Cuentas de prueba pre-cargadas en SQLite al iniciar:
   - Cooperativa 1: `quebrada@feria.local` (*Manos de la Quebrada*)
   - Cooperativa 2: `puna@feria.local` (*Puna Alta*)
   - Comprador: cualquier email válido y nombre (ej. `ana@example.com` / `Ana Quispe`)

## Verificación, build y tests

```bash
# Backend (ESLint + tsc + Vitest/Supertest)
cd api
npm run check
npm run test:coverage

# Frontend (ESLint + tsc + Vitest/Testing Library + Vite build)
cd web
npm run check
npm run build
```

## Documentación del proyecto
- Plan de trabajo y backlog: [`docs/plan.md`](docs/plan.md)
- Bitácora de decisiones con IA: [`docs/bitacora.md`](docs/bitacora.md)
- Medición de impacto: [`docs/impacto.md`](docs/impacto.md)
- Cheatsheet del equipo: [`docs/cheatsheet.md`](docs/cheatsheet.md)
- Especificación OpenAPI 3.0: [`docs/openapi.yaml`](docs/openapi.yaml)

## Próximos pasos (fuera del MVP)
- Integración con pasarela de pagos en línea.
- Seguimiento logístico de envíos y notificaciones por WhatsApp/email.
- Migración de `node:sqlite` a PostgreSQL administrado.
