<script setup>
import { computed, ref } from 'vue'
import { estadoStock, useStore } from '../composables/useStore'
import { normalizar, num, bs } from '../utils'

const { productos, stats, busqueda, abrirModal, eliminar } = useStore()

const CAPACIDAD_REFERENCIA = 40
const ETIQUETA = { ok: 'Disponible', bajo: 'Stock bajo', agotado: 'Agotado' }

// Color propio por marca: el círculo-monograma identifica la marca de cada tarjeta.
const COLOR_MARCA = {
  Samsung: ['#e5e9fb', '#1b2f9e'],
  Apple: ['#eeeeef', '#171717'],
  Oppo: ['#dcf5ec', '#00755c'],
  Honor: ['#dff4fd', '#0077a8'],
  Google: ['#e8f0fe', '#2f5fd0'],
  Xiaomi: ['#ffe8d6', '#c24e00'],
  Tecno: ['#e0f7fa', '#00707a'],
  Infinix: ['#e8f7e9', '#1c6b24'],
  ZTE: ['#fde8e8', '#b42318'],
  Realme: ['#fff3bf', '#8a6d00'],
}

const estiloMarca = (p) => {
  const [fondo, texto] = COLOR_MARCA[p.marca] ?? ['#e6ecf5', '#2f4c7c']
  return { background: fondo, color: texto }
}

const filtro = ref('todos')
const categoria = ref('')
const marcaFiltro = ref('')
const orden = ref('nombre')
const confirmando = ref(null)

const categorias = computed(() =>
  [...new Set(productos.value.map((p) => p.categoria))].sort((a, b) => a.localeCompare(b, 'es')),
)

// Marcas presentes en el inventario, con su cantidad de modelos.
const marcas = computed(() => {
  const conteo = new Map()
  for (const p of productos.value) {
    const m = String(p.marca ?? '').trim()
    if (m) conteo.set(m, (conteo.get(m) ?? 0) + 1)
  }
  return [...conteo.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'es'))
    .map(([nombre, cantidad]) => ({ nombre, cantidad }))
})

// El círculo de la tarjeta filtra por su marca (segundo clic: quita el filtro).
function verMarca(p) {
  const m = String(p.marca ?? '').trim()
  if (!m) return
  marcaFiltro.value = marcaFiltro.value === m ? '' : m
}

const lista = computed(() => {
  const terminos = normalizar(busqueda.value).split(/\s+/).filter(Boolean)
  const base = productos.value.filter((p) => {
    if (filtro.value !== 'todos' && estadoStock(p) !== filtro.value) return false
    if (categoria.value && p.categoria !== categoria.value) return false
    if (marcaFiltro.value && p.marca !== marcaFiltro.value) return false
    const texto = normalizar(`${p.nombre} ${p.categoria} ${p.marca}`)
    return terminos.every((t) => texto.includes(t))
  })
  const comparadores = {
    nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
    'precio-desc': (a, b) => b.precio - a.precio,
    'precio-asc': (a, b) => a.precio - b.precio,
    'stock-asc': (a, b) => a.stock - b.stock,
  }
  return [...base].sort(comparadores[orden.value])
})

const filtrando = computed(
  () => filtro.value !== 'todos' || categoria.value !== '' || marcaFiltro.value !== '' || busqueda.value.trim() !== '',
)

const porcentaje = (p) => (p.stock === 0 ? 0 : Math.max(5, Math.min(100, (p.stock / CAPACIDAD_REFERENCIA) * 100)))

function limpiarFiltros() {
  filtro.value = 'todos'
  categoria.value = ''
  marcaFiltro.value = ''
  busqueda.value = ''
}

function borrar(p) {
  eliminar(p)
  confirmando.value = null
}
</script>

<template>
  <section class="catalog" aria-labelledby="titulo-catalogo">
    <header class="catalog__head">
      <div>
        <h2 id="titulo-catalogo">Catálogo</h2>
        <p class="muted" role="status">
          {{ filtrando ? `${lista.length} de ${stats.total} equipos` : `${stats.total} equipos registrados` }}
        </p>
      </div>

      <div class="catalog__controls">
        <div class="segmented" role="group" aria-label="Filtrar por estado de stock">
          <button type="button" :class="{ on: filtro === 'todos' }" :aria-pressed="filtro === 'todos'" @click="filtro = 'todos'">
            Todos
          </button>
          <button type="button" :class="{ on: filtro === 'bajo' }" :aria-pressed="filtro === 'bajo'" @click="filtro = 'bajo'">
            Stock bajo <b>{{ stats.bajos }}</b>
          </button>
          <button type="button" :class="{ on: filtro === 'agotado' }" :aria-pressed="filtro === 'agotado'" @click="filtro = 'agotado'">
            Agotados <b>{{ stats.agotados }}</b>
          </button>
        </div>

        <label class="select">
          <span class="sr-only">Categoría</span>
          <select v-model="categoria">
            <option value="">Todas las categorías</option>
            <option v-for="c in categorias" :key="c" :value="c">{{ c }}</option>
          </select>
        </label>

        <label class="select">
          <span class="sr-only">Marca</span>
          <select v-model="marcaFiltro">
            <option value="">Todas las marcas</option>
            <option v-for="m in marcas" :key="m.nombre" :value="m.nombre">{{ m.nombre }} ({{ m.cantidad }})</option>
          </select>
        </label>

        <label class="select">
          <span class="sr-only">Ordenar por</span>
          <select v-model="orden">
            <option value="nombre">Nombre A–Z</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="stock-asc">Menos stock primero</option>
          </select>
        </label>
      </div>
    </header>

    <TransitionGroup v-if="lista.length" name="lift" tag="div" class="grid">
      <article v-for="p in lista" :key="p.id" class="card" :class="`card--${estadoStock(p)}`">
        <img v-if="p.img" class="card__img" :src="p.img" :alt="`Imagen de ${p.nombre}`" :aria-label="`Imagen de ${p.nombre}`" />
        <div class="card__top">
          <button
            type="button"
            class="mono mono--marca"
            :style="estiloMarca(p)"
            :disabled="!p.marca"
            :aria-pressed="marcaFiltro === p.marca"
            :aria-label="p.marca ? `Filtrar por marca ${p.marca}` : undefined"
            :title="p.marca ? `Marca ${p.marca} — clic para filtrar` : undefined"
            @click="verMarca(p)"
          >
            {{ (p.marca || p.nombre).trim().charAt(0).toUpperCase() }}
          </button>
          <div class="card__id">
            <h3>{{ p.nombre }}</h3>
            <p>{{ p.marca || 'Sin marca' }}</p>
          </div>
        </div>

        <div class="card__row">
          <p class="card__price">{{ bs.format(p.precio) }}</p>
          <span class="tag">{{ p.categoria }}</span>
        </div>

        <div class="meter" role="img" :aria-label="`${p.stock} unidades en stock`">
          <i :style="{ width: porcentaje(p) + '%' }"></i>
        </div>

        <div class="card__foot">
          <span class="pill" :class="`pill--${estadoStock(p)}`">{{ ETIQUETA[estadoStock(p)] }}</span>
          <span class="card__units"><b>{{ num.format(p.stock) }}</b> uds</span>

          <div v-if="confirmando === p.id" class="confirm" role="alert">
            <span>¿Eliminar?</span>
            <button type="button" class="chip chip--danger" @click="borrar(p)">Sí</button>
            <button type="button" class="chip" @click="confirmando = null">No</button>
          </div>
          <div v-else class="card__actions">
            <button type="button" class="icon-btn" :aria-label="`Editar ${p.nombre}`" @click="abrirModal(p)">
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
            </button>
            <button type="button" class="icon-btn icon-btn--danger" :aria-label="`Eliminar ${p.nombre}`" @click="confirmando = p.id">
              <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
            </button>
          </div>
        </div>
      </article>
    </TransitionGroup>

    <div v-else class="empty">
      <template v-if="stats.total === 0">
        <p class="empty__title">Tu catálogo está vacío</p>
        <p class="muted">Agrega tu primer equipo para empezar a controlar el stock.</p>
        <button class="btn btn--primary" type="button" @click="abrirModal()">Agregar producto</button>
      </template>
      <template v-else>
        <p class="empty__title">Nada coincide con tu búsqueda</p>
        <p class="muted">Prueba con otros términos o quita los filtros activos.</p>
        <button class="btn" type="button" @click="limpiarFiltros">Limpiar filtros</button>
      </template>
    </div>
  </section>
</template>
