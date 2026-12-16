# Bitácora · Issue #13

## 2026-12-16 · Aprobación de identidad mediante JWT (#13)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Proceder con la propuesta para evitar suplantación de identidad.
- Qué propuso la IA: Verificar Bearer JWT en extraerSolicitante, adaptar controladores protegidos, conservar permisos, migrar CORS y OpenAPI y probar tokens inválidos y suplantación con cabeceras. Mantener públicos el catálogo y POST /pedidos.
- Decisión: 🟢 aceptado
- Por qué: Evitar suplantación de identidad, según el motivo explícito del usuario.
- Cómo lo verificamos: Propuesta aprobada por el usuario; implementación y verificación pendientes. Issue asignada a H00d3dBunNy y rama fix/13-validar-token-peticiones vinculada desde desarrollo.

## 2026-12-16 · Autorización de publicación de PR (#13)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): ¿No podés enviar la PR 24?
- Qué propuso la IA: Publicar la rama de #13 y abrir una PR hacia desarrollo con verificación Bearer, aislamiento de rol, CORS, pruebas y OpenAPI.
- Decisión: 🟢 aceptado
- Por qué: El usuario solicita publicar la corrección cuyo motivo aprobado es evitar suplantación de identidad.
- Cómo lo verificamos: npm run check pasó con 102 pruebas, incluidas 37 pruebas HTTP Bearer. El ataque original cambió de 200 a 401 y se conservaron los controles legítimos. OpenAPI y referencias comprobados; prueba manual adicional del usuario no informada. La edición local de .env.example queda fuera de la publicación.
