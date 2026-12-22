<script setup>
import { onMounted } from 'vue'
import { useStore } from './composables/useStore'
import { useOllama } from './composables/useOllama'
import StatsBento from './components/StatsBento.vue'
import CatalogPanel from './components/CatalogPanel.vue'
import CopilotPanel from './components/CopilotPanel.vue'
import ProductModal from './components/ProductModal.vue'
import ToastHost from './components/ToastHost.vue'

const { busqueda, chatAbierto, alternarChat, cerrarChat, abrirModal, tema, alternarTema } = useStore()
const { estado, cargarModelos } = useOllama()

const ETIQUETA = {
  listo: 'En línea',
  cargando: 'Conectando',
  'sin-modelos': 'Sin modelos',
  'sin-conexion': 'Sin conexión',
}

onMounted(cargarModelos)
</script>

<template>
  <div class="app" :class="{ 'app--chat': chatAbierto }">
    <header class="topbar">
      <a class="brand" href="/" aria-label="Nova Stock, inicio">
        <svg class="brand__logo" viewBox="0 0 40 40" aria-hidden="true">
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#c6ff4a" />
              <stop offset="1" stop-color="#8f74ff" />
            </linearGradient>
          </defs>
          <rect x="11" y="3" width="18" height="34" rx="5.5" fill="none" stroke="url(#lg)" stroke-width="3" />
          <path d="M16 13h8M16 19h5" stroke="url(#lg)" stroke-width="2.6" stroke-linecap="round" />
          <circle cx="20" cy="30" r="2" fill="url(#lg)" />
        </svg>
        <span class="brand__text">
          <strong>Nova Stock</strong>
          <small>Inventario inteligente</small>
        </span>
      </a>

      <label class="search">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <span class="sr-only">Buscar en el inventario</span>
        <input v-model="busqueda" type="search" placeholder="Buscar por nombre, marca o categoría…" autocomplete="off" />
      </label>

      <div class="topbar__actions">
        <button class="btn" type="button" :aria-pressed="tema === 'oscuro'" :title="tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'" @click="alternarTema">
          <svg v-if="tema === 'oscuro'" class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>
          <svg v-else class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
          <span class="btn__label">{{ tema === 'oscuro' ? 'Modo claro' : 'Modo oscuro' }}</span>
        </button>
        <button class="btn btn--ai" type="button" :aria-pressed="chatAbierto" @click="alternarChat">
          <span class="dot" :class="`dot--${estado}`" aria-hidden="true"></span>
          <span class="btn__label">Nova IA</span>
          <small class="btn__sub">{{ ETIQUETA[estado] }}</small>
        </button>
        <button class="btn btn--primary" type="button" @click="abrirModal()">
          <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          <span class="btn__label">Nuevo</span>
        </button>
      </div>
    </header>

    <div class="stage">
      <main class="main">
        <StatsBento />
        <CatalogPanel />
      </main>
      <CopilotPanel />
    </div>

    <div v-if="chatAbierto" class="scrim" aria-hidden="true" @click="cerrarChat"></div>
    <button v-if="!chatAbierto" class="fab" type="button" @click="alternarChat">
      <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" /><path d="M18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z" /></svg>
      Preguntar a Nova IA
    </button>

    <ProductModal />
    <ToastHost />
  </div>
</template>
