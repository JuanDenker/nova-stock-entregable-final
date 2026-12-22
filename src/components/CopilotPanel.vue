<script setup>
import { nextTick, ref, watch } from 'vue'
import { useStore } from '../composables/useStore'
import { useOllama } from '../composables/useOllama'

const SUGERENCIAS = [
  '¿Qué celulares tienen poco stock?',
  '¿Cuál es el más caro del inventario?',
  'Compara el Galaxy S24 con el iPhone 15',
  '¿Cuánto vale todo el inventario?',
]

const ESTADOS = {
  listo: 'En línea',
  cargando: 'Conectando…',
  'sin-modelos': 'Sin modelos',
  'sin-conexion': 'Sin conexión',
}

const { chatAbierto, cerrarChat, productos } = useStore()
const {
  modelos, modeloId, estado, cargando, errorModelos, mensajes, generando, errorChat,
  hayModelos, modeloActual, puedePreguntar, cargarModelos, enviar, detener, limpiarConversacion,
} = useOllama()

const texto = ref('')
const registro = ref(null)
const campo = ref(null)

const ESPERANDO = (m) => m.rol === 'asistente' && m.estado === 'generando' && m.contenido === ''

function ajustarAltura() {
  const el = campo.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight + 2, 132)}px`
}

function mandar(valor) {
  const t = (typeof valor === 'string' ? valor : texto.value).trim()
  if (!t || !puedePreguntar.value) return
  texto.value = ''
  nextTick(ajustarAltura)
  enviar(t)
}

function exportarConversacion() {
  const lineas = mensajes.value
    .filter((m) => m.contenido.trim() !== '')
    .map((m) => `${m.rol === 'usuario' ? 'Tú' : 'Nova IA'}: ${m.contenido.trim()}`)
  if (lineas.length === 0) return
  const texto = ['Conversación de Nova IA', ...lineas].join('\n')
  const blob = new Blob([texto], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = 'nova-ia-conversacion.txt'
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  URL.revokeObjectURL(url)
}

function alTeclear(e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    mandar()
  }
}

watch(mensajes, async () => {
  await nextTick()
  if (registro.value) registro.value.scrollTop = registro.value.scrollHeight
}, { deep: true })

watch(texto, () => nextTick(ajustarAltura))

watch(generando, async (activo) => {
  if (activo) return
  await nextTick()
  if (puedePreguntar.value) campo.value?.focus({ preventScroll: true })
})

watch(chatAbierto, async (abierto) => {
  if (!abierto) return
  await nextTick()
  ajustarAltura()
  campo.value?.focus({ preventScroll: true })
})
</script>

<template>
  <aside class="dock" :class="{ 'dock--abierto': chatAbierto }" aria-label="Nova IA, asistente del inventario" @keydown.esc="cerrarChat">
    <header class="dock__head">
      <span class="orb" :class="`orb--${estado}`" aria-hidden="true"></span>
      <div class="dock__title">
        <h2>Nova IA</h2>
        <p role="status">{{ ESTADOS[estado] }}<span v-if="modeloActual"> · <strong>{{ modeloActual.nombre }}</strong></span></p>
      </div>
      <button class="icon-btn" type="button" aria-label="Cerrar asistente" @click="cerrarChat">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </header>

    <div class="dock__tools">
      <label class="select select--grow">
        <span class="sr-only">Modelo de Ollama</span>
        <select v-model="modeloId" :disabled="!hayModelos || cargando || generando">
          <option v-if="!hayModelos" value="">{{ cargando ? 'Cargando modelos…' : 'Sin modelos disponibles' }}</option>
          <option v-for="m in modelos" :key="m.id" :value="m.id">{{ m.nombre }}</option>
        </select>
      </label>
      <button class="btn btn--sm" type="button" :disabled="cargando || generando" @click="cargarModelos">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" /></svg>
        {{ cargando ? 'Actualizando' : 'Actualizar' }}
      </button>
      <button class="btn btn--sm" type="button" :disabled="!mensajes.length" title="Exportar la conversación en un archivo .txt" @click="exportarConversacion">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16" /></svg>
        Exportar
      </button>
      <button class="btn btn--sm" type="button" :disabled="!mensajes.length" title="Limpiar la conversación" @click="limpiarConversacion">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16M7 16l-3-3 8-8 6 6-5 5z" /></svg>
        Limpiar
      </button>
    </div>

    <div v-if="errorModelos" class="alert" role="alert">
      <p>{{ errorModelos }}</p>
      <button class="btn btn--sm" type="button" :disabled="cargando" @click="cargarModelos">Reintentar</button>
    </div>

    <div ref="registro" class="dock__log" aria-live="polite">
      <div v-if="!mensajes.length" class="intro">
        <p class="intro__title">Pregúntame sobre tu inventario</p>
        <p class="muted">
          Conozco tus {{ productos.length }} equipos, su precio y su stock. También puedo comparar modelos y recomendarte según el uso.
        </p>
      </div>

      <div v-for="m in mensajes" :key="m.id" class="msg" :class="[`msg--${m.rol}`, `msg--${m.estado}`]">
        <p class="msg__who">{{ m.rol === 'usuario' ? 'Tú' : 'Nova IA' }}</p>
        <div class="msg__bubble">
          <span v-if="ESPERANDO(m)" class="typing" role="status" aria-label="Nova IA está escribiendo"><i></i><i></i><i></i></span>
          <template v-else>
            <span class="msg__text">{{ m.contenido }}</span><span v-if="m.estado === 'generando'" class="caret" aria-hidden="true"></span>
          </template>
        </div>
        <p v-if="m.estado === 'detenida' || m.estado === 'incompleta'" class="msg__note">
          Respuesta {{ m.estado === 'detenida' ? 'detenida' : 'incompleta' }}
        </p>
      </div>
    </div>

    <div v-if="errorChat" class="alert" role="alert">
      <p>{{ errorChat }}</p>
    </div>

    <div class="dock__suggest" aria-label="Preguntas sugeridas">
      <button v-for="s in SUGERENCIAS" :key="s" class="chip" type="button" :disabled="!puedePreguntar" @click="mandar(s)">{{ s }}</button>
    </div>

    <form class="dock__form" @submit.prevent="mandar()">
      <label class="sr-only" for="pregunta">Tu pregunta</label>
      <textarea
        id="pregunta"
        ref="campo"
        v-model="texto"
        rows="1"
        :disabled="!hayModelos || cargando"
        :placeholder="generando ? 'Nova IA está respondiendo…' : hayModelos ? 'Escribe tu pregunta…' : 'Conecta un modelo de Ollama para preguntar…'"
        @keydown="alTeclear"
      ></textarea>
      <button v-if="generando" class="send send--stop" type="button" aria-label="Detener respuesta" @click="detener">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" /></svg>
      </button>
      <button v-else class="send" type="submit" aria-label="Enviar pregunta" :disabled="!puedePreguntar || !texto.trim()">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l14-7-5 14-2.5-5.5z" /></svg>
      </button>
    </form>
    <p class="dock__hint">Enter envía · Shift+Enter nueva línea</p>
  </aside>
</template>
