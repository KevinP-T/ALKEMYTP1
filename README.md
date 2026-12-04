# Feria Andina · Cardón Software

MVP para gestión de catálogo, pedidos y ventas de cooperativas regionales (RF1–RF5).

## Stack tecnológico
- **Runtime y lenguaje:** Node.js 22+ (probado con Node 24), npm 10+ y TypeScript 5.8 en modo `strict` (ESM).
- **Backend (`api/`):** Express 5, SQLite integrado (`node:sqlite` con consultas parametrizadas), `tsx`, ESLint, Vitest y Supertest.
- **Frontend (`web/`):** React 19, Redux Toolkit (`react-redux`), Vite 7, CSS Modules con variables CSS, ESLint, Vitest y Testing Library (`jsdom`).
- **Diseño y especificación:** Google Stitch (prototipos HTML/PNG y tokens en `docs/stitch/`) y OpenAPI 3.0 (`docs/openapi.yaml`).

## Estructura del repositorio
```text
feria-andina/
├── .agents/
│   ├── commands/          # Comandos personalizados de IA (/describir-pr)
│   └── skills/            # Skills reutilizables (nuevo-endpoint, debug-error, refactor-seguro)
├── .github/
│   ├── workflows/ci.yml   # Pipeline de CI en push a main y PRs hacia main
│   └── copilot-instructions.md
├── api/                   # Backend Express + TypeScript + node:sqlite + Vitest + Supertest
├── web/                   # Frontend Vite + React + Redux Toolkit + CSS Modules + Testing Library
├── docs/                  # plan.md, bitacora.md, impacto.md, cheatsheet.md, openapi.yaml
├── .env.example           # Variables de entorno de referencia
├── AGENTS.md              # Convenciones del proyecto para asistentes de IA
└── CHANGELOG.md           # Historial de versiones (Keep a Changelog + SemVer)
```

## Instalación y puesta en marcha en limpio

1. Clonar el repositorio y entrar a la carpeta:
   ```bash
   git clone https://github.com/KevinP-T/ALKEMYTP1.git
   cd ALKEMYTP1
   ```
2. Copiar el archivo de variables de entorno de ejemplo (opcional; nunca subir `.env` ni `*.db`):
   ```bash
   cp .env.example .env
   ```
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
- Migración de `node:sqlite` a PostgreSQL administrado y autenticación con tokens JWT firmados.
