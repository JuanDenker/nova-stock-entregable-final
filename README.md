# Nova Stock — inventario de celulares con IA local (Vue 3 + Ollama)

**Actividad 5 — Diseño Web II: «Integración de IA local con Ollama en un proyecto Vue»**
**Estudiante:** Juan David Denker Ortega · **Docente:** Ing. Jared López L.

Aplicación web para gestionar el inventario de una tienda de celulares, con **Nova IA**, un asistente que responde sobre el stock usando un modelo de lenguaje que corre **en local** con Ollama (sin servicios en la nube).

## 1. Proyecto base elegido

- **Proyecto base:** **[COMPLETAR: nombre del proyecto base]**
- **Enlace al repositorio original:** **[COMPLETAR: URL]**

Sobre esa base se rediseñó la aplicación completa (arquitectura, componentes y sistema visual) y se integró Ollama. Usa Vue 3 (Composition API, `<script setup>`) y Vite; el inventario persiste en `localStorage`.

## 2. Modelo de Ollama utilizado

- **Modelo base:** `qwen2.5-coder:1.5b`
- **Modelo personalizado:** `qwen-coder-juandenker` (creado con un `Modelfile`)

```bash
ollama pull qwen2.5-coder:1.5b
ollama create qwen-coder-juandenker -f Modelfile
# o, si ya lo tenías con otro nombre:
ollama cp qwen-coder-inventario qwen-coder-juandenker
ollama list
```

La aplicación elige automáticamente `qwen-coder-juandenker` si está instalado (constante `MODELO_PERSONALIZADO` en `src/composables/useOllama.js`) y muestra su nombre en la cabecera de Nova IA. También permite cambiar de modelo desde un selector.

## 3. Instrucciones de ejecución

Requisitos: Node.js 18+, npm y Ollama.

```bash
ollama serve                 # si no corre ya como servicio (http://localhost:11434)
npm install
npm run dev
```

Abrir `http://localhost:5173`. La URL de Ollama se toma de `VITE_OLLAMA_URL` (ver `.env.example`) o, si no existe, de `http://<host de la página>:11434`. Si se accede desde otra máquina o una VM (`npm run dev -- --host 0.0.0.0`), iniciar Ollama con `OLLAMA_HOST=0.0.0.0 OLLAMA_ORIGINS=* ollama serve`.

## 4. Descripción de la integración

**Llamada a la API.** `fetch` a `POST /api/chat` con `stream: true`; el stream NDJSON se lee con `response.body.getReader()` y el texto aparece mientras se genera. Los modelos instalados se listan con `GET /api/tags`.

**Contexto.** Cada pregunta envía un mensaje de sistema con el inventario en JSON y un resumen calculado en el cliente (total, unidades, valor, más caro, stock bajo y agotados), además de los últimos 4 mensajes de la conversación para que el modelo mantenga el hilo. Temperatura 0.2.

**Arquitectura.**

| Archivo | Rol |
| --- | --- |
| `src/composables/useOllama.js` | Toda la lógica de IA: modelos, streaming, historial, errores, cancelación. |
| `src/composables/useStore.js` | Estado del inventario (CRUD, métricas, persistencia, avisos, modal, panel de IA). |
| `src/components/CopilotPanel.vue` | Interfaz de **Nova IA**. |
| `src/components/CatalogPanel.vue` | Catálogo en tarjetas con filtros, orden y búsqueda. |
| `src/components/StatsBento.vue` | Métricas del inventario. |
| `src/components/ProductModal.vue` | Alta y edición con validación (`<dialog>` nativo). |
| `src/components/ToastHost.vue` | Avisos de éxito y error. |

**Estados manejados.**
- *Conexión:* `cargando`, `listo`, `sin-modelos`, `sin-conexion` (indicador en la barra superior y en el panel).
- *Generación:* indicador «escribiendo» (tres puntos) y cursor durante el streaming; mensajes `completa`, `incompleta` o `detenida`.
- *Errores:* Ollama apagado o sin permiso de origen (CORS), error HTTP, sin modelos, respuesta vacía o inválida, conexión interrumpida; con acción de reintento.
- *Cancelación:* botón **Detener** con `AbortController`.

## 5. Modificaciones visuales

- Tema claro/oscuro con botón en la cabecera para alternar (persiste en `localStorage`). El modo claro usa fondo blanco y una paleta azul suave; el modo oscuro redefine las variables azules, de modo que el modo claro se ve mejor con el fondo blanco.
- Moneda en bolívares: los precios se muestran con el formato `Bs.` (p. ej. `Bs. 1.234,5`). La IA recibe los precios en Bs. en su resumen y prompt.
- Panel de métricas tipo *bento*: valor del inventario, modelos, unidades y barra de salud del stock.
- Catálogo en tarjetas con monograma de marca (o imagen, ver abajo), medidor de stock y etiquetas de estado; filtros por estado y categoría, y orden por nombre, precio o stock.
- Alta/edición en ventana modal; eliminación con confirmación dentro de la tarjeta.
- Campo **Imagen del modelo** en el alta/edición (PNG, JPG o WebP; el mismo formato para todos los equipos). La imagen se guarda como data URL, se muestra en la tarjeta y puede quitarse desde el modal.
- **Nova IA** como panel lateral fijo en escritorio y hoja inferior en móvil, con indicador de «escribiendo…», historial de la sesión, **botones «Exportar» (convención de chat en un archivo `.txt`) y «Limpiar»**, sugerencias rápidas y botón Detener.
- Responsive, atributos ARIA, foco visible y respeto a `prefers-reduced-motion`.

## 6. Dificultades encontradas y cómo se resolvieron

- **Proyecto incompleto al recibir el rediseño:** faltaban `package.json`, `index.html`, `vite.config.js`, `main.js` y `App.vue`; se reconstruyeron a partir de los imports.
- **CORS al acceder por IP:** se resolvió iniciando Ollama con `OLLAMA_HOST` y `OLLAMA_ORIGINS`, y añadiendo `VITE_OLLAMA_URL`.
- **Cifras inventadas por modelos pequeños:** se envía un resumen ya calculado y se baja la temperatura.
- **Modelos con razonamiento:** se detectan por capacidades y se envía `think: false`.
- **[COMPLETAR: agregar cualquier otra dificultad real]**

## Evidencia de funcionamiento

Capturas de una consulta real al modelo local y del listado `ollama list` / `ollama ps`: carpeta `docs/evidencia/`.

**[COMPLETAR: agregar capturas, p. ej. `![Consulta](docs/evidencia/consulta.png)`]**

## Relación con el ODS 8: Trabajo decente y crecimiento económico

Integrar un modelo de lenguaje local aporta al ODS 8 en dos sentidos. Reduce la dependencia de servicios en la nube con costos variables: una tienda pequeña puede tener un asistente inteligente sobre su propio inventario sin pagar por uso ni enviar sus datos a terceros, lo que favorece un crecimiento económico más inclusivo. Además, desarrollar la integración permitió practicar una habilidad cada vez más demandada, el uso de LLMs en aplicaciones web, que mejora la empleabilidad en el sector tecnológico.
