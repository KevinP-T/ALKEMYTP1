---
name: commits-granulares
description: >-
  Estandariza commits granulares (máximo 1 archivo por commit), ordenados por
  dependencias y con formato Conventional Commits en español y cuerpo obligatorio.
  Usar de forma obligatoria antes de ejecutar cualquier `git commit`.
---

# Commits granulares y convencionales

## 1. Precondiciones antes de commitear

1. Verificar rama activa (`git branch --show-current`): prohibido commitear en `main`.
2. Verificar archivos en *stage* (`git diff --cached --name-only`): debe haber **exactamente 1 archivo**.
3. Si un mismo archivo contiene múltiples cambios lógicamente independientes (por ejemplo, dos reglas, funciones o secciones no acopladas), dividirlos en commits separados:
   - Preferir edición y commit incremental cambio por cambio.
   - Si los cambios ya existen en el árbol de trabajo, particionar el *staging* de forma selectiva (parche/hunks) sin usar `git add -p` interactivo si no hay TTY disponible.

## 2. Orden de dependencias y ruptura

1. **Orden ascendente (bottom-up):** commitear primero las definiciones o dependencias base y después sus consumidores, evitando commits intermedios rotos o con referencias inexistentes:
   - Nivel 1: esquemas, contratos, tipos, modelos, utilidades base o skills.
   - Nivel 2: lógica de negocio o componentes que consumen el Nivel 1.
   - Nivel 3: integraciones, disparadores (`AGENTS.md`), configuración y pruebas.
   - Nivel 4: documentación y bitácora (`docs/bitacora-issues-<id>.md`).
2. **Breaking changes:** si un commit rompe compatibilidad con contratos, APIs, esquemas o reglas previas:
   - Añadir `!` tras el dominio en la cabecera: `<tipo>(<dominio>)!: <verbo> ...`.
   - Usar obligatoriamente el **Molde Extendido** incluyendo `BREAKING CHANGE: <impacto y migración>`.

## 3. Formato de cabecera

```text
<tipo>(<dominio>)[!]: <verbo imperativo> <descripción concisa>
```

- **`tipo` permitido:** `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `ci`.
- **`dominio` (`scope`) obligatorio:** en español, minúsculas y sin espacios (`agentes`, `bitacora`, `autenticacion`, `api`, `web`, etc.).
- **Idioma y estilo:** español con ortografía natural y tildes (`añadir`, `corregir`, `estandarizar`, `validación`, `bitácora`).
- **Verbo imperativo:** iniciar la descripción en modo imperativo/infinitivo consistente con el historial del repo (`añadir`, `definir`, `corregir`, `extraer`, `registrar`, `estandarizar`).
- **Sin punto final:** la cabecera no termina en `.` y se recomienda mantenerla en ≤ 72 caracteres.
- **Separación:** dejar una línea en blanco obligatoria entre cabecera y cuerpo.

## 4. Cuerpo obligatorio (2 moldes)

Todo commit debe incluir cuerpo eligiendo uno de estos dos moldes:

### Molde Simple (por defecto)
Para cambios acotados, directos y sin ruptura ni decisiones arquitectónicas complejas:

```text
<tipo>(<dominio>): <verbo imperativo> <descripción concisa>

Qué: <cambio concreto realizado en el archivo>
Por qué: <motivo técnico o funcional (opcionalmente #id de issue)>
```

### Molde Extendido
Para cambios complejos, refactors estructurales, partición en varios commits de un mismo archivo o cualquier *breaking change*:

```text
<tipo>(<dominio>)[!]: <verbo imperativo> <descripción concisa>

Contexto: <estado previo o restricción que origina el cambio>
Cambio: <detalle técnico de la modificación en el archivo>
Impacto: <efectos en dependencias, consumidores o flujo>
Verificación: <prueba, comando o revisión ejecutada (o n/a)>
BREAKING CHANGE: <incluir solo si aplica: qué rompe y cómo migrar>
```

## 5. Checklist de verificación final

- [ ] Rama distinta de `main`.
- [ ] `git diff --cached --name-only` muestra exactamente 1 archivo.
- [ ] El commit no referencia archivos o símbolos que se commitearán después.
- [ ] Cabecera con `tipo(dominio): verbo ...`, tildes correctas y sin punto final.
- [ ] Cuerpo completo según Molde Simple o Molde Extendido (y `!` + `BREAKING CHANGE` si hay ruptura).
