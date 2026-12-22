# Bitácora · Issue #12

## 2026-12-16 · Aprobación de emisión JWT en login (#12)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Apruebo; el motivo es que me parece correcta la propuesta.
- Qué propuso la IA: Conectar firmarToken al login para ambos roles, responder con usuario y token, propagar errores, probar la emisión y actualizar OpenAPI. Mantener las validaciones actuales sin verificar la propiedad del email.
- Decisión: 🟢 aceptado
- Por qué: Al usuario le parece correcta la propuesta.
- Cómo lo verificamos: Revisión de la propuesta por el usuario; implementación y verificación pendientes. Issue asignada a H00d3dBunNy y rama feat/12-login-devuelve-token vinculada desde desarrollo.

## 2026-12-16 · Ajuste de carga de entorno al iniciar API (#12)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): El login responde AUTH_SECRET_NO_CONFIGURADO; el usuario pregunta por qué no se carga el archivo .env.
- Qué propuso la IA: Emitir JWT en login leyendo AUTH_SECRET del entorno, con export manual para la prueba local.
- Decisión: 🟡 ajustado
- Por qué: El usuario señala que el arranque no carga AUTH_SECRET desde .env y solicita que se cargue.
- Cómo lo verificamos: Respuesta HTTP 500 aportada por el usuario y revisión de scripts dev/start, que ejecutan tsx sin carga de .env.

## 2026-12-16 · Petición pendiente: cargar .env en arranque (#12)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Cargar la configuración desde .env al iniciar la API.
- Qué propuso la IA: Pendiente de propuesta.

## 2026-12-16 · Aprobación de carga del .env raíz (#12)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Dale, procedé, después de aclarar la ubicación de .env y el papel de .env.example.
- Qué propuso la IA: Cargar el .env de la raíz desde dev/start usando la opción nativa de Node, respetar el entorno existente, añadir regresión y actualizar las instrucciones, sin dependencias nuevas.
- Decisión: 🟢 aceptado
- Por qué: El usuario solicita cargar AUTH_SECRET desde .env para no tener que exportarlo manualmente al iniciar la API.
- Cómo lo verificamos: Alcance y ruta ALKEMYTP1/.env confirmados por el usuario; verificación de implementación pendiente.

## 2026-12-16 · Validación final y autorización de publicación (#12)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Sí, confirmá, enviá el push y creá la PR.
- Qué propuso la IA: Publicar la rama de #12 y abrir una PR hacia desarrollo con emisión JWT en login, carga del .env raíz, pruebas y documentación.
- Decisión: 🟢 aceptado
- Por qué: El usuario confirma que el login devuelve el JWT esperado y autoriza publicar la entrega validada.
- Cómo lo verificamos: Prueba manual aportada por el usuario: POST /auth/login de comprador respondió HTTP 200 con usuario y token. npm run check pasó con 79 pruebas; OpenAPI fue leído y se comprobaron las respuestas 200/500. La edición local de .env.example queda fuera de la entrega.
