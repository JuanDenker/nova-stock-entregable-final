<script setup>
import { onBeforeUnmount, watch } from 'vue'
import { useStore } from '../composables/useStore'

const { toast, cerrarToast } = useStore()
let temporizador = null

watch(
  toast,
  (actual) => {
    clearTimeout(temporizador)
    if (actual) temporizador = setTimeout(cerrarToast, actual.tipo === 'error' ? 6500 : 4000)
  },
  { flush: 'post' },
)

onBeforeUnmount(() => clearTimeout(temporizador))
</script>

<template>
  <Transition name="toast">
    <div v-if="toast" :key="toast.id" class="toast" :class="`toast--${toast.tipo}`" :role="toast.tipo === 'error' ? 'alert' : 'status'">
      <span class="toast__bar" aria-hidden="true"></span>
      <p>{{ toast.texto }}</p>
      <button class="icon-btn" type="button" aria-label="Cerrar aviso" @click="cerrarToast">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  </Transition>
</template>
