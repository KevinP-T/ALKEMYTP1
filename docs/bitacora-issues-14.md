# Bitácora · Issue #14

## 2026-12-16 · Propuesta de sesión y envío de JWT (#14)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Continuar con la última issue de la secuencia #11–#14 y avanzar más rápido.
- Qué propuso la IA: Conservar el token del login en Redux, enviar Authorization Bearer desde el helper compartido y verificar login, peticiones protegidas y cierre de sesión.
- Decisión: 🟢 aceptado
- Por qué: El usuario indicó «si asi terminamos lo que seria 11,12,13,14» y confirmó «si por favor vamos mas rapido en esta».
- Cómo lo verificamos: Revisión de propuesta por el usuario. Implementación local: npm run check (39 pruebas aprobadas), npm run build y git diff --check -- web correctos. Revisión y prueba manual del usuario pendientes; integración completa pendiente de las PR de #12 y #13.

## 2026-12-16 · Verificación integrada y autorización de publicación (#14)
- Quién: alex278fi
- Herramienta: Codex
- Prompt (resumido o link a la skill): Probar #11–#14 en una rama temporal, borrarla al terminar y publicar la PR.
- Qué propuso la IA: Integrar las ramas en un worktree temporal, ejecutar las suites y comprobar los thunks reales de la web contra una API con base en memoria.
- Decisión: 🟢 aceptado
- Por qué: El usuario pidió «PROBA LUEGO BORRA ESA RAMA Y SI ESTA BIEN LOS CAMBIOS DIME» y, tras recibir los resultados satisfactorios, autorizó «subi pr».
- Cómo lo verificamos: API: npm run check, 116 pruebas aprobadas. Web: npm run check, 39 pruebas aprobadas, y npm run build correcto. Prueba integrada: login, JWT en Redux, pedidos, productos, ventas y cierre de sesión correctos; ausencia de token, token inválido, identidad alterada y cabeceras antiguas devuelven 401. Rama temporal eliminada; cambios locales del usuario conservados.
