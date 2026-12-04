# Feria Andina · Cardón Software

Plataforma de catálogo y pedidos para cooperativas regionales.

## Requisitos
- Node.js 22+ (probado con Node 24)
- npm 10+

## Estructura del repositorio
```text
feria-andina/
├── .agents/
│   ├── commands/          # Comandos personalizados de IA (ej. /describir-pr)
│   └── skills/            # Skills reutilizables (nuevo-endpoint, debug-error, refactor-seguro)
├── .github/
│   ├── workflows/ci.yml   # Pipeline de CI en PRs hacia main
│   └── copilot-instructions.md
├── api/                   # Backend Express + TypeScript + Vitest + Supertest
├── web/                   # Frontend React + Redux Toolkit + CSS Modules + Testing Library
├── docs/                  # Diseño de API, OpenAPI (openapi.yaml) y bitácoras
├── .env.example           # Variables de entorno de referencia
├── AGENTS.md              # Convenciones para asistentes de IA
└── CHANGELOG.md           # Historial de versiones (Keep a Changelog + SemVer)
```

## Configuración inicial

1. Clonar el repositorio y entrar a la carpeta:
   ```bash
   git clone https://github.com/KevinP-T/ALKEMYTP1.git
   cd ALKEMYTP1
   ```
2. Copiar el archivo de variables de entorno de ejemplo (opcional en local; no subir `.env` al repo):
   ```bash
   cp .env.example .env
   ```
3. Instalar dependencias en `api/` y `web/` (no hay `package.json` en la raíz):
   ```bash
   cd api && npm ci
   cd ../web && npm ci
   ```

## Verificación y tests

Ejecutar la verificación completa (`lint`, `typecheck` y `test`) en cada paquete:

- **Backend (`api/`):**
  ```bash
  cd api
  npm run check
  npm run test:coverage
  ```
- **Frontend (`web/`):**
  ```bash
  cd web
  npm run check
  ```

## Documentación de la API
- Especificación OpenAPI 3.0: [`docs/openapi.yaml`](docs/openapi.yaml)
- Diseño de pedidos y reglas de negocio: [`docs/api-pedidos.md`](docs/api-pedidos.md)
