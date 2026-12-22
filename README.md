# Nova Stock — inventario de celulares con IA local (Vue 3 + Ollama)

**Entregable final — Diseño Web II**
«Proyecto web dinámico con Framework JS e inteligencia artificial para potenciar la presencia digital de emprendimientos locales de Santa Cruz»

**Estudiante:** Juan David Denker Ortega · **Docente:** Ing. Jared López L. · **Fecha:** 21/12/2026

Aplicación web para gestionar el inventario de una tienda de celulares. Incluye **Nova IA**, un asistente que responde preguntas sobre el stock con un modelo de lenguaje que se ejecuta **en local** con Ollama, sin servicios en la nube. El desarrollo se apoyó en **OpenCode** como agente de codificación asistida.

## Enlaces

| Recurso | Enlace |
| --- | --- |
| **Repositorio en GitHub** | **[https://github.com/JuanDenker/nova-stock-entregable-final.git** |
| Proyecto base utilizado | **https://github.com/JuanDenker/ejemplo_de_proyecto.git** |
| Informe IMRyD (PDF) | Se entrega en Moodle junto con el ZIP |

## Funcionalidades

- **Inventario:** alta, edición y eliminación de productos (con confirmación), validación de formularios, imagen opcional por modelo y persistencia en `localStorage`.
- **Catálogo:** tarjetas con precio en bolivianos (`Bs.`), medidor de stock y estado (disponible, stock bajo, agotado); búsqueda, filtros por estado, categoría y marca, y orden por nombre, precio o stock.
- **Indicadores:** valor del inventario, número de modelos, unidades y barra de salud del stock.
- **Nova IA:** chat con respuestas en tiempo real, selección de modelo, botón Detener, exportación de la conversación a `.txt`, limpieza del historial y preguntas sugeridas.
- **Interfaz:** modo claro y oscuro, diseño adaptable a móvil, atributos ARIA y respeto a `prefers-reduced-motion`.

## Requisitos

- Node.js 18 o superior y npm.
- [Ollama](https://ollama.com) instalado y en ejecución.
- Modelo `qwen2.5-coder:1.5b` (base) y `qwen-coder-juandenker` (personalizado).
- Versiones usadas: Ollama **[COMPLETAR: `ollama --version`]** · Node.js **[COMPLETAR: `node -v`]**.

## Instalación y ejecución

```bash
# 1. Modelo de Ollama
ollama pull qwen2.5-coder:1.5b
ollama create qwen-coder-juandenker -f Modelfile
ollama list

# 2. Servicio (si no corre ya como servicio, http://localhost:11434)
ollama serve

# 3. Aplicación
npm install
npm run dev
```

Abrir `http://localhost:5173`. Para generar la versión de producción: `npm run build` (la salida queda en `dist/`).

El archivo `Modelfile` está incluido en el repositorio. La aplicación elige automáticamente `qwen-coder-juandenker` si está instalado (constante `MODELO_PERSONALIZADO` en `src/composables/useOllama.js`); también permite cambiar de modelo desde un selector.

### Configuración de la URL de Ollama

La URL se toma de `VITE_OLLAMA_URL` (ver `.env.example`) o, si no existe, de `http://<host de la página>:11434`.

Si se accede desde otra máquina o una máquina virtual:

```bash
npm run dev -- --host 0.0.0.0
OLLAMA_HOST=0.0.0.0 OLLAMA_ORIGINS=* ollama serve
```

> `OLLAMA_ORIGINS=*` acepta peticiones desde cualquier origen. Úsese solo en una red de pruebas.

## Integración con Ollama

- **Modelos:** `GET /api/tags` lista los modelos instalados.
- **Chat:** `POST /api/chat` con `stream: true`. La respuesta llega como líneas NDJSON que se leen con `response.body.getReader()`, de modo que el texto aparece mientras se genera. Temperatura 0.2; si el modelo tiene razonamiento se envía `think: false`.
- **Contexto:** cada pregunta incluye el inventario en JSON, un resumen calculado en el cliente (total, unidades, valor, más caro, stock bajo, agotados y stock por marca) y los últimos 4 mensajes completos.
- **Estados de conexión:** `cargando`, `listo`, `sin-modelos` y `sin-conexion`.
- **Estados de generación:** indicador de escritura, cursor durante el streaming y mensajes `completa`, `incompleta` o `detenida`.
- **Errores:** Ollama apagado o sin permiso de origen (CORS), error HTTP, sin modelos, respuesta vacía o inválida y conexión interrumpida, con opción de reintento.
- **Cancelación:** botón Detener con `AbortController`.

## Estructura del proyecto

```text
nova-stock/
├── docs/evidencia/            capturas de funcionamiento y de OpenCode
├── public/favicon.svg
├── src/
│   ├── components/
│   │   ├── CatalogPanel.vue   catálogo, filtros, búsqueda y orden
│   │   ├── CopilotPanel.vue   interfaz de Nova IA
│   │   ├── ProductModal.vue   alta y edición con validación
│   │   ├── StatsBento.vue     indicadores del inventario
│   │   └── ToastHost.vue      avisos de éxito y error
│   ├── composables/
│   │   ├── useOllama.js       modelos, streaming, errores y cancelación
│   │   └── useStore.js        inventario, métricas, persistencia y tema
│   ├── App.vue · main.js · utils.js · style.css
├── Modelfile                  definición del modelo personalizado
├── .env.example               URL opcional de Ollama
├── index.html · vite.config.js · package.json
└── README.md
```

## Diseño visual

- Tema claro con fondo blanco y azules suaves, y tema oscuro alternable desde la cabecera (se recuerda la elección).
- Sin degradados ni colores neón; el amarillo se reserva para las etiquetas de precio.
- Animaciones limitadas a los indicadores de carga y a los avisos.
- Precios con formato `Bs. 1.234,5`; la IA recibe los precios en la misma moneda.
- Panel de Nova IA fijo en escritorio y hoja inferior en móvil.

## Uso de OpenCode

- **Instalación:** **[COMPLETAR: método, p. ej. `npm install -g opencode-ai`]** · versión **[COMPLETAR: `opencode --version`]**.
- **Proveedor y modelo:** **[COMPLETAR: OpenCode Zen u OpenRouter, y nombre del modelo]**.
- **Configuración:** **[COMPLETAR: `opencode.json` o `/connect`; no subir claves al repositorio]**.

| # | Tarea encomendada | Archivo | Commit |
| --- | --- | --- | --- |
| 1 | Corregir el selector de modelo aplastado en el panel de IA | `src/style.css` | **[COMPLETAR]** |
| 2 | Mejorar el contraste del precio en modo oscuro | `src/style.css` | **[COMPLETAR]** |
| 3 | Respuesta completa a «¿Qué celulares tienen poco stock?» | `src/composables/useOllama.js` | **[COMPLETAR]** |
| 4 | Verificación con `npm run build` | — | **[COMPLETAR]** |

Los prompts, los resultados y los ajustes manuales están descritos en el informe IMRyD.

## Problemas encontrados y soluciones

| Problema | Solución |
| --- | --- |
| Faltaban archivos de arranque al recibir el rediseño | Se reconstruyeron `package.json`, `index.html`, `vite.config.js`, `main.js` y `App.vue` |
| Bloqueo CORS al acceder por IP | `OLLAMA_HOST`, `OLLAMA_ORIGINS` y `VITE_OLLAMA_URL` |
| Cifras inventadas por modelos pequeños | Resumen calculado en el cliente y temperatura baja |
| Modelos con razonamiento | Se detectan por capacidades y se envía `think: false` |
| Advertencia del editor sobre `line-clamp` | Se añadió la propiedad estándar junto a `-webkit-line-clamp` |
| Respuesta incompleta sobre stock bajo | Tarea 3 de OpenCode: **[COMPLETAR: resultado final]** |
| **[COMPLETAR: otra dificultad real]** | **[COMPLETAR]** |

## Evidencia de funcionamiento

Las capturas se guardan en `docs/evidencia/`:

```markdown
![Ollama](docs/evidencia/ollama.png)
![Consulta al modelo](docs/evidencia/consulta.png)
![OpenCode configurado](docs/evidencia/opencode-config.png)
![OpenCode, tarea 1](docs/evidencia/opencode-tarea1.png)
```

**[COMPLETAR: guardar las capturas con estos nombres, pegar aquí las líneas anteriores sin los bloques de código y borrar este aviso]**

## Limitaciones y mejoras futuras

- Los datos se guardan en el navegador y las imágenes ocupan espacio de `localStorage`; un servidor con base de datos resolvería ambas cosas.
- Un modelo de 1.5B parámetros puede omitir datos aunque se los proporcionemos, por lo que las respuestas deben verificarse.
- **Inicio de sesión con roles:** un administrador (gestiona productos, ve el valor del inventario y administra usuarios) y un vendedor (consulta el catálogo, usa Nova IA y registra ventas). Requiere servidor, contraseñas cifradas, sesiones, rutas protegidas en Vue y verificación del rol en el servidor.
- Historial de ventas, alertas de reposición y pruebas automatizadas.

## Relación con el ODS 8: Trabajo decente y crecimiento económico

Usar un modelo local y herramientas de código abierto reduce la dependencia de servicios en la nube con costos variables: una tienda pequeña puede contar con un asistente sobre su propio inventario sin pagar por consulta, aunque necesita equipo y mantenimiento. Además, integrar modelos de lenguaje y evaluar críticamente el código generado por un agente desarrolla competencias demandadas en el empleo.

## Uso de herramientas de IA

- **Ollama (local):** modelo de lenguaje de la aplicación.
- **OpenCode:** agente de codificación para las tareas indicadas arriba.
- **Claude (Anthropic):** apoyo para la hoja de estilos, la revisión del proyecto y el borrador del informe. El autor revisó y es responsable del contenido entregado.