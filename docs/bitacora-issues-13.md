# Bitácora · Issue #13

## 2026-12-16 · Aprobación de identidad mediante JWT (#13)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Proceder con la propuesta para evitar suplantación de identidad.
- Qué propuso la IA: Verificar Bearer JWT en extraerSolicitante, adaptar controladores protegidos, conservar permisos, migrar CORS y OpenAPI y probar tokens inválidos y suplantación con cabeceras. Mantener públicos el catálogo y POST /pedidos.
- Decisión: 🟢 aceptado
- Por qué: Evitar suplantación de identidad, según el motivo explícito del usuario.
- Cómo lo verificamos: Propuesta aprobada por el usuario; implementación y verificación pendientes. Issue asignada a H00d3dBunNy y rama fix/13-validar-token-peticiones vinculada desde desarrollo.
