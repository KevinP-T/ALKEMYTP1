---
name: Feria Andina
colors:
  surface: '#fcf9f4'
  surface-dim: '#dcdad5'
  surface-bright: '#fcf9f4'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3ee'
  surface-container: '#f0ede9'
  surface-container-high: '#ebe8e3'
  surface-container-highest: '#e5e2dd'
  on-surface: '#1c1c19'
  on-surface-variant: '#404944'
  inverse-surface: '#31302d'
  inverse-on-surface: '#f3f0eb'
  outline: '#707973'
  outline-variant: '#bfc9c2'
  surface-tint: '#2e6952'
  primary: '#00432f'
  on-primary: '#ffffff'
  primary-container: '#1e5b45'
  on-primary-container: '#94d1b5'
  inverse-primary: '#96d3b7'
  secondary: '#a53b19'
  on-secondary: '#ffffff'
  secondary-container: '#ff7d55'
  on-secondary-container: '#6e1b00'
  tertiary: '#5e2a28'
  on-tertiary: '#ffffff'
  tertiary-container: '#7a403d'
  on-tertiary-container: '#feafaa'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#b2f0d3'
  primary-fixed-dim: '#96d3b7'
  on-primary-fixed: '#002115'
  on-primary-fixed-variant: '#10503b'
  secondary-fixed: '#ffdbd1'
  secondary-fixed-dim: '#ffb59f'
  on-secondary-fixed: '#3a0a00'
  on-secondary-fixed-variant: '#852402'
  tertiary-fixed: '#ffdad7'
  tertiary-fixed-dim: '#ffb3ae'
  on-tertiary-fixed: '#380c0c'
  on-tertiary-fixed-variant: '#6e3634'
  background: '#fcf9f4'
  on-background: '#1c1c19'
  surface-variant: '#e5e2dd'
typography:
  display-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  display-sm-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.005em
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.25rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

Este sistema de diseño define una estética editorial andina contemporánea, cálida, limpia y altamente legible para **Feria Andina**, una plataforma regional de comercio justo. La experiencia busca evocar la cercanía de un mercado artesanal curado: transmite confianza, autenticidad, respeto por el origen y claridad en cada transacción.

El estilo combina **Minimalismo Editorial** —amplios espacios en alabastro cálido, jerarquía tipográfica firme y composición ordenada— con **detalles táctiles sutiles** inspirados en la geometría y el ritmo de los textiles andinos, aplicados con moderación en separadores, etiquetas y acentos de interfaz para no competir con la fotografía de los productos.

## Colors

La paleta parte de un modo claro luminoso y orgánico que prioriza la lectura cómoda y el contraste natural:

- **Fondo principal (Alabastro / Arena cálido):** `#FBF8F3` como lienzo general de la plataforma.
- **Superficies y tarjetas:** `#FFFFFF` para tarjetas de producto y contenedores elevados, delimitadas por bordes sutiles en tono piedra (`#E6DDD0`).
- **Color primario (Verde cardón profundo):** `#1E5B45` reservado para botones principales, acciones de compra, estados activos y enlaces clave.
- **Color secundario (Terracota andino):** `#C4512D` para etiquetas destacadas, ofertas, insignias de comercio justo y detalles artesanales.
- **Texto principal y secundario:** Carbón oscuro (`#1A2421`) para títulos y cuerpo principal; gris pizarra cálido (`#5C6662`) para metadatos, descripciones breves y texto de apoyo.
- **Cabecera (Header):** Verde oscuro/carbón (`#182620`) con texto en blanco o alabastro para anclar la navegación superior con sobriedad.

## Typography

Se combinan dos familias tipográficas complementarias: **Plus Jakarta Sans** aporta calidez y firmeza editorial en títulos y encabezados, mientras que **Inter** garantiza máxima legibilidad en descripciones, controles de interfaz y listados.

Para precios, descuentos, cantidades de inventario y totales de carrito se debe aplicar `font-variant-numeric: tabular-nums` sobre **Inter** (`title-md` o `label-lg`), asegurando alineación vertical impecable en grillas de productos y resúmenes de compra. En pantallas móviles, los títulos superiores a `32px` escalan automáticamente a `display-sm-mobile` (`30px`).

## Layout & Spacing

El sistema utiliza una **grilla fluida de 12 columnas** con un ancho máximo de contenido de `1280px` centrado sobre el fondo alabastro (`#FBF8F3`). El ritmo espacial se apoya en múltiplos de `4px` y `8px` para mantener aire editorial entre tarjetas y secciones.

- **Móvil (`< 640px`):** 4 columnas, márgenes laterales de `16px` (`1rem`), tarjetas apiladas o en grilla de 2 columnas para catálogo compacto.
- **Tableta (`640px – 1024px`):** 8 columnas, márgenes de `24px` (`1.5rem`), grillas de 2 a 3 productos por fila.
- **Escritorio (`> 1024px`):** 12 columnas, márgenes mínimos de `24px` (`1.5rem`), grillas de 3 a 4 productos por fila y barra lateral de filtros fija cuando aplique.

## Elevation & Depth

La jerarquía visual se construye mediante **contornos de bajo contraste** combinados con **sombras ambientales muy suaves**:

- Las tarjetas y paneles blancos (`#FFFFFF`) se separan del fondo `#FBF8F3` mediante un borde sutil de `1px` en tono piedra (`#E6DDD0`) y una sombra difusa casi imperceptible (`0 2px 8px rgba(26, 36, 33, 0.04)`).
- En estados `hover` de tarjetas interactivas, la sombra se intensifica ligeramente (`0 6px 16px rgba(26, 36, 33, 0.08)`) sin recurrir a elevaciones bruscas.
- Los modales y menús desplegables utilizan una sombra más profunda (`0 12px 32px rgba(24, 38, 32, 0.12)`) manteniendo el borde `#E6DDD0`.

## Shapes

Se adopta un lenguaje de formas **redondeado (`roundedness: 2`)**, equilibrando cercanía artesanal con precisión moderna. Los botones, campos de entrada y tarjetas estándar utilizan un radio base de `0.5rem` (`8px`), mientras que los contenedores destacados o banners editoriales emplean `1rem` (`16px`). Las insignias y chips de categoría pueden usar redondeado completo tipo píldora.

## Components

- **Botones:** El botón primario usa fondo verde cardón profundo (`#1E5B45`) con texto blanco (`#FFFFFF`) y radio de `8px`. El botón secundario presenta fondo transparente o blanco con borde `#E6DDD0` y texto en `#1A2421`. Las acciones destructivas o de énfasis artesanal usan terracota (`#C4512D`).
- **Chips y Etiquetas:** Las etiquetas de oferta, origen o comercio justo utilizan fondo terracota (`#C4512D`) con texto blanco o un tinte suave cálido con texto `#C4512D` en `label-sm` en mayúsculas. Los chips de filtro usan fondo `#FFFFFF`, borde `#E6DDD0` y estado activo en `#1E5B45`.
- **Tarjetas de Producto:** Fondo `#FFFFFF`, borde `1px solid #E6DDD0`, imagen superior con relación de aspecto `4:3` o `1:1`, título en `Plus Jakarta Sans` (`#1A2421`), nombre del productor en `#5C6662` y precio con números tabulares.
- **Campos de Entrada (Inputs):** Fondo `#FFFFFF`, borde `#E6DDD0`, texto `#1A2421` y foco en `#1E5B45` con anillo sutil de `2px`.
- **Checkboxes y Radio Buttons:** Contorno `#E6DDD0` en reposo; estado seleccionado relleno en `#1E5B45` con icono blanco.
- **Listas:** Filas limpias separadas por divisores horizontales de `1px` en `#E6DDD0`, con generoso padding vertical (`space-md`).
- **Cabecera y Detalles Textiles:** La barra superior en verde oscuro/carbón (`#182620`) ancla la navegación. Los separadores de sección y pies de página pueden incorporar un filete geométrico sutil inspirado en guardas textiles andinas en tonos `#E6DDD0` o `#C4512D` a baja opacidad.