# Bitácora · Issue #11

## 2026-12-16 · Ajuste de biblioteca para tokens (#11)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Modificar la propuesta para usar jose y presentarla brevemente.
- Qué propuso la IA: Implementar firmarToken y verificarToken con HMAC-SHA256 mediante node:crypto, AUTH_SECRET y pruebas de firma y vencimiento.
- Decisión: 🟡 ajustado
- Por qué: El usuario solicita cambiar la propuesta para usar jose.
- Cómo lo verificamos: review de la propuesta; sin implementación ni pruebas ejecutadas.

## 2026-12-16 · Petición pendiente: usar jose (#11)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Modificar la propuesta para usar jose y volver a presentarla brevemente.
- Qué propuso la IA: Pendiente de propuesta.

## 2026-12-16 · Aprobación del módulo JWT con jose (#11)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Implementar la propuesta aprobada usando jose.
- Qué propuso la IA: Añadir jose y funciones asíncronas para firmar y verificar JWT HS256 con AUTH_SECRET de al menos 32 bytes, duración de una hora y pruebas, sin integrar aún login ni middleware.
- Decisión: 🟢 aceptado
- Por qué: La biblioteca jose permite reducir el código a implementar frente a node:crypto.
- Cómo lo verificamos: Revisión de la propuesta por el usuario; verificación de implementación pendiente.
