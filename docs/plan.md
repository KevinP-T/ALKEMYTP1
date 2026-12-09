# Plan de trabajo · Feria Andina

## Equipo y roles
*(Trabajo individual asumiendo todos los roles de Cardón Software).*

| Persona | Rol(es) | Herramienta de IA principal |
|---|---|---|
| KevinP-T | Tech lead, Back, Front, QA, DevOps y Bitácora | Antigravity (y comparativa inicial con Codex en M1) |

## Backlog priorizado
Tablero en GitHub Projects: [Cardboard (#2)](https://github.com/users/KevinP-T/projects/2/views/1)

| # | Historia de usuario (link al issue) | Criterios de aceptación clave | Estimación | Responsable | Sprint |
|---|---|---|---|---|---|
| RF1 | [#4 · Login simple por rol](https://github.com/KevinP-T/ALKEMYTP1/issues/4) — Como cooperativa o comprador, quiero iniciar sesión simple según mi rol para acceder solo a mis acciones. | `POST /auth/login` valida rol y email/cooperativa; `404` si la cooperativa no existe; pantalla de login en React. | S | KevinP-T | Sprint 1 |
| RF2 | [#5 · ABM de productos con stock](https://github.com/KevinP-T/ALKEMYTP1/issues/5) — Como cooperativa, quiero gestionar el ABM de mis productos con stock para publicar mi catálogo. | `GET /productos` pagina de a 20 con SQL parametrizado; `POST`/`PATCH`/`DELETE` bloquean modificaciones de otra cooperativa (`403`). | M | KevinP-T | Sprint 1 |
| RF3 | [#6 · Armado y confirmación de pedido](https://github.com/KevinP-T/ALKEMYTP1/issues/6) — Como comprador, quiero armar un pedido y confirmarlo sin superar el stock disponible. | `POST /pedidos` calcula total en servidor redondeado a 2 decimales, descuenta stock y devuelve `409` si falta stock. | M | KevinP-T | Sprint 1 |
| RF4 | [#7 · Estados del pedido](https://github.com/KevinP-T/ALKEMYTP1/issues/7) — Como cooperativa, quiero avanzar el estado de mis pedidos en orden (`recibido → preparado → entregado`). | `PATCH /pedidos/:id/estado` rechaza saltos inválidos (`409`) y pedidos ajenos (`403`); el comprador ve el estado actualizado. | M | KevinP-T | Sprint 2 |
| RF5 | [#8 · Panel de ventas](https://github.com/KevinP-T/ALKEMYTP1/issues/8) — Como cooperativa, quiero ver un panel de ventas por producto y por mes para saber qué se vendió más. | `GET /ventas` ejecuta `GROUP BY` SQL parametrizado filtrado por cooperativa y renderiza tablas responsive en `PanelVentas`. | M | KevinP-T | Sprint 2 |

## Sprints
- **Sprint 1 (01/12 al 02/12):** Configuración del repo (`AGENTS.md`, skills en `.agents/skills/`), diseño en `docs/api-pedidos.md`, catálogo (`RF2`), pedidos con casos borde y seguridad OWASP A01 (`RF3`), y pipeline CI en GitHub Actions.
- **Sprint 2 (03/12 al 04/12):** Unificación en SQLite real (`node:sqlite`), login simple (`RF1`), ABM completo (`RF2`), flujo de estados `recibido → preparado → entregado` (`RF4`), panel de ventas SQL (`RF5`), UI responsive con Vite y cierre documental (`plan`, `bitacora`, `impacto`, `cheatsheet`).

## Acuerdos del equipo
- Ramas: `feature/*` / `feat/*` partiendo de `main`.
- Commits siguiendo **Conventional Commits**.
- Nadie mergea a `main` con el pipeline de CI en rojo (el workflow corre `lint`, `typecheck`, `build` y `test`).
- Ninguna credencial ni archivo `.env` o `.db` entra al repositorio.

## Riesgos y cómo los manejamos
| Riesgo | Qué hacemos si pasa |
|---|---|
| Desfase entre contrato OpenAPI (`docs/openapi.yaml`) y rutas reales en `api/src/routes/` | Comparar rutas y tests contra `docs/openapi.yaml` antes de cerrar cada sprint. |
| Acceso indebido entre cooperativas (OWASP A01 / IDOR) | Validar identidad y pertenencia en `auth.middleware.ts` y `pedidos.service.ts` con tests negativos (`401`/`403`) obligatorios. |
| README desactualizado al incorporar nuevos scripts o servidores | Clonar el repo en una carpeta vacía y seguir el `README.md` de cero antes de la entrega final. |
