import { computed, ref, watch } from 'vue'
import SEMILLA from '../data/inventario.json'

const STORAGE_KEY = 'inventario-celulares'
const VERSION_KEY = 'inventario-celulares-version'
export const UMBRAL_BAJO = 5

const EJEMPLOS = [
  { id: 1, nombre: 'Galaxy S24 256 GB', categoria: 'Gama alta', marca: 'Samsung', precio: 799, stock: 6 },
  { id: 2, nombre: 'iPhone 15 128 GB', categoria: 'Gama alta', marca: 'Apple', precio: 829, stock: 4 },
  { id: 3, nombre: 'Redmi Note 13 Pro 256 GB', categoria: 'Gama media', marca: 'Xiaomi', precio: 329, stock: 18 },
  { id: 4, nombre: 'Galaxy A55 128 GB', categoria: 'Gama media', marca: 'Samsung', precio: 399, stock: 12 },
  { id: 5, nombre: 'Moto G84 256 GB', categoria: 'Gama media', marca: 'Motorola', precio: 249, stock: 9 },
  { id: 6, nombre: 'Pixel 8a 128 GB', categoria: 'Gama media', marca: 'Google', precio: 499, stock: 7 },
  { id: 7, nombre: 'Redmi 13C 128 GB', categoria: 'Gama de entrada', marca: 'Xiaomi', precio: 129, stock: 35 },
  { id: 8, nombre: 'Galaxy A15 128 GB', categoria: 'Gama de entrada', marca: 'Samsung', precio: 169, stock: 3 },
]

const aNumero = (v) =>
  typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : Number.NaN

function normalizarImagen(p) {
  if (typeof p.img !== 'string' || !/^data:image\//.test(p.img)) return ''
  return p.img
}

function normalizar(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null
  const id = aNumero(p.id)
  const precio = aNumero(p.precio)
  const stock = aNumero(p.stock)
  const nombre = String(p.nombre ?? '').trim()
  const categoria = String(p.categoria ?? '').trim()
  const marca = String(p.marca ?? '').trim()
  const img = normalizarImagen(p)
  const valido =
    Number.isInteger(id) && id > 0 && nombre !== '' && categoria !== '' &&
    Number.isFinite(precio) && precio >= 0 && Number.isSafeInteger(stock) && stock >= 0
  return valido ? { id, nombre, categoria, marca, precio, stock, img } : null
}

/* ---------- estado compartido ---------- */
const toast = ref(null)
const busqueda = ref('')
const modal = ref({ abierto: false, producto: null })
const chatAbierto = ref(
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(min-width: 1100px)').matches
    : true,
)

/* ---------- tema (claro / oscuro) ---------- */
const TEMA_KEY = 'nova-tema'
const TEMA_OSCURO = 'oscuro'

function temaInicial() {
  if (typeof window === 'undefined') return 'claro'
  try {
    if (window.localStorage.getItem(TEMA_KEY) === TEMA_OSCURO) return TEMA_OSCURO
  } catch {
    /* localStorage no disponible */
  }
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? TEMA_OSCURO
    : 'claro'
}

const tema = ref(temaInicial())

function aplicarTema(valor) {
  tema.value = valor
  if (typeof document !== 'undefined') document.documentElement.setAttribute('data-theme', valor)
  try {
    window.localStorage.setItem(TEMA_KEY, valor)
  } catch {
    /* el tema no se puede persistir */
  }
}

if (typeof document !== 'undefined') aplicarTema(tema.value)

function alternarTema() {
  aplicarTema(tema.value === TEMA_OSCURO ? 'claro' : TEMA_OSCURO)
}

let toastId = 0

function notificar(texto, tipo = 'exito') {
  toast.value = { id: ++toastId, texto, tipo }
}

function cargar() {
  const ejemplos = () => SEMILLA.productos.map(normalizar).filter(Boolean)
  try {
    const crudo = localStorage.getItem(STORAGE_KEY)
    const versionGuardada = localStorage.getItem(VERSION_KEY)
    if (crudo === null || versionGuardada !== String(SEMILLA.version)) return ejemplos()
    const datos = JSON.parse(crudo)
    if (!Array.isArray(datos)) throw new Error('El inventario guardado no es una lista.')
    const validos = datos.map(normalizar).filter(Boolean)
    if (datos.length > 0 && validos.length === 0) throw new Error('Ningún producto guardado es válido.')
    if (validos.length !== datos.length) {
      notificar('Algunos productos guardados no eran válidos y se omitieron.', 'error')
    }
    return validos
  } catch (error) {
    console.error('No se pudo leer el inventario guardado:', error)
    notificar('No se pudo leer el inventario guardado. Se cargaron los productos de ejemplo.', 'error')
    return ejemplos()
  }
}

const productos = ref(cargar())

watch(
  productos,
  (lista) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lista))
      localStorage.setItem(VERSION_KEY, String(SEMILLA.version))
    } catch (error) {
      console.error('No se pudo guardar el inventario:', error)
      notificar('No se pudo guardar en este navegador: los cambios podrían perderse al recargar.', 'error')
    }
  },
  { deep: true },
)

const stats = computed(() => {
  const lista = productos.value
  const agotados = lista.filter((p) => p.stock === 0).length
  const bajos = lista.filter((p) => p.stock > 0 && p.stock <= UMBRAL_BAJO).length
  return {
    total: lista.length,
    unidades: lista.reduce((t, p) => t + p.stock, 0),
    valor: lista.reduce((t, p) => t + p.precio * p.stock, 0),
    agotados,
    bajos,
    ok: lista.length - agotados - bajos,
  }
})

export const estadoStock = (p) => (p.stock === 0 ? 'agotado' : p.stock <= UMBRAL_BAJO ? 'bajo' : 'ok')

function agregar(datos) {
  const id = productos.value.reduce((m, p) => Math.max(m, p.id), 0) + 1
  productos.value.push({ id, ...datos })
  notificar(`«${datos.nombre}» se agregó al inventario.`)
}

function actualizar(id, datos) {
  const i = productos.value.findIndex((p) => p.id === id)
  if (i === -1) {
    notificar('El producto que intentabas editar ya no existe.', 'error')
    return false
  }
  productos.value[i] = { id, ...datos }
  notificar(`«${datos.nombre}» se actualizó correctamente.`)
  return true
}

function eliminar(producto) {
  productos.value = productos.value.filter((p) => p.id !== producto.id)
  notificar(`«${producto.nombre}» se eliminó del inventario.`)
}

export function useStore() {
  return {
    productos, stats, toast, busqueda, modal, chatAbierto, tema,
    notificar, agregar, actualizar, eliminar,
    cerrarToast: () => (toast.value = null),
    abrirModal: (producto = null) => (modal.value = { abierto: true, producto }),
    cerrarModal: () => (modal.value = { abierto: false, producto: null }),
    alternarChat: () => (chatAbierto.value = !chatAbierto.value),
    cerrarChat: () => (chatAbierto.value = false),
    alternarTema,
  }
}
