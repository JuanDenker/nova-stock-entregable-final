<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useStore } from '../composables/useStore'

const { productos, modal, agregar, actualizar, cerrarModal, notificar } = useStore()

const CATEGORIAS_BASE = ['Gama alta', 'Gama media', 'Gama de entrada', 'Plegables', 'Gaming', 'Accesorios']
const MARCAS_BASE = ['Samsung', 'Apple', 'Oppo', 'Honor', 'Google', 'Xiaomi', 'Tecno', 'Infinix', 'ZTE', 'Realme']
const FORMATS_IMAGEN = ['image/png', 'image/jpeg', 'image/webp']

const dialogo = ref(null)
const form = reactive(vacio())
const errores = ref({})
const inputImagen = ref(null)

const editando = computed(() => modal.value.producto !== null)
const categorias = computed(() => [...new Set([...CATEGORIAS_BASE, ...productos.value.map((p) => p.categoria)])])
// Solo las marcas de la lista; si se edita un producto antiguo con otra marca
// (p. ej. Motorola), esa marca se conserva como opción para no perder el dato.
const marcas = computed(() => {
  const opciones = [...MARCAS_BASE]
  const actual = String(form.marca ?? '').trim()
  if (actual && !opciones.includes(actual)) opciones.push(actual)
  return opciones
})

function vacio() {
  return { id: null, nombre: '', marca: '', categoria: '', precio: '', stock: '', img: '' }
}

const aNumero = (v) =>
  typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : Number.NaN

watch(
  () => modal.value.abierto,
  async (abierto) => {
    const d = dialogo.value
    if (!d) return
    if (abierto) {
      Object.assign(form, vacio(), modal.value.producto ?? {})
      errores.value = {}
      if (!d.open) d.showModal()
      await nextTick()
      d.querySelector('input')?.focus()
    } else if (d.open) {
      d.close()
    }
  },
)

function elegirImagen(e) {
  const archivo = e.target.files?.[0]
  e.target.value = ''
  if (!archivo) return
  if (!FORMATS_IMAGEN.includes(archivo.type)) {
    notificar('Formato de imagen no permitido. Usa PNG, JPG o WebP.', 'error')
    return
  }
  const lector = new FileReader()
  lector.onload = () => { form.img = String(lector.result ?? '') }
  lector.readAsDataURL(archivo)
}

function quitarImagen() {
  form.img = ''
  if (inputImagen.value) inputImagen.value.value = ''
}

function quitarError(campo) {
  if (errores.value[campo]) errores.value = { ...errores.value, [campo]: undefined }
}

function validar() {
  const e = {}
  const precio = aNumero(form.precio)
  const stock = aNumero(form.stock)
  if (String(form.nombre).trim() === '') e.nombre = 'El nombre es obligatorio.'
  if (String(form.marca).trim() === '') e.marca = 'Selecciona una marca.'
  if (String(form.categoria).trim() === '') e.categoria = 'La categoría es obligatoria.'
  if (!Number.isFinite(precio) || precio < 0) e.precio = 'Ingresa un precio válido (0 o más).'
  if (!Number.isSafeInteger(stock) || stock < 0) e.stock = 'Ingresa un stock entero (0 o más).'
  return e
}

function guardar() {
  errores.value = validar()
  if (Object.values(errores.value).some(Boolean)) {
    notificar('Revisa los campos marcados antes de guardar.', 'error')
    return
  }
  const datos = {
    nombre: String(form.nombre).trim(),
    marca: String(form.marca).trim(),
    categoria: String(form.categoria).trim(),
    precio: aNumero(form.precio),
    stock: aNumero(form.stock),
    img: String(form.img || ''),
  }
  if (form.id !== null) actualizar(form.id, datos)
  else agregar(datos)
  cerrarModal()
}
</script>

<template>
  <dialog ref="dialogo" class="modal" aria-labelledby="titulo-modal" @close="cerrarModal" @click.self="cerrarModal">
    <form class="sheet" novalidate @submit.prevent="guardar">
      <header class="sheet__head">
        <div>
          <p class="eyebrow">{{ editando ? 'Editar equipo' : 'Nuevo equipo' }}</p>
          <h2 id="titulo-modal">{{ editando ? form.nombre || 'Producto' : 'Agregar al catálogo' }}</h2>
        </div>
        <button class="icon-btn" type="button" aria-label="Cerrar" @click="cerrarModal">
          <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>

      <div class="fields">
        <div class="field field--full">
          <label for="f-nombre">Nombre y versión <span aria-hidden="true">*</span></label>
          <input id="f-nombre" v-model="form.nombre" placeholder="Ej. Galaxy S24 256 GB" :aria-invalid="errores.nombre ? 'true' : undefined" @input="quitarError('nombre')" />
          <p v-if="errores.nombre" class="field__error">{{ errores.nombre }}</p>
        </div>

        <div class="field">
          <label for="f-marca">Marca <span aria-hidden="true">*</span></label>
          <select id="f-marca" v-model="form.marca" :aria-invalid="errores.marca ? 'true' : undefined" @change="quitarError('marca')">
            <option value="" disabled>Selecciona una marca</option>
            <option v-for="m in marcas" :key="m" :value="m">{{ m }}</option>
          </select>
          <p v-if="errores.marca" class="field__error">{{ errores.marca }}</p>
        </div>

        <div class="field">
          <label for="f-categoria">Categoría <span aria-hidden="true">*</span></label>
          <input id="f-categoria" v-model="form.categoria" list="lista-categorias" placeholder="Gama media" :aria-invalid="errores.categoria ? 'true' : undefined" @input="quitarError('categoria')" />
          <datalist id="lista-categorias">
            <option v-for="c in categorias" :key="c" :value="c" />
          </datalist>
          <p v-if="errores.categoria" class="field__error">{{ errores.categoria }}</p>
        </div>

        <div class="field">
          <label for="f-precio">Precio (Bs.) <span aria-hidden="true">*</span></label>
          <input id="f-precio" v-model="form.precio" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00" :aria-invalid="errores.precio ? 'true' : undefined" @input="quitarError('precio')" />
          <p v-if="errores.precio" class="field__error">{{ errores.precio }}</p>
        </div>

        <div class="field">
          <label for="f-stock">Unidades en stock <span aria-hidden="true">*</span></label>
          <input id="f-stock" v-model="form.stock" type="number" min="0" step="1" inputmode="numeric" placeholder="0" :aria-invalid="errores.stock ? 'true' : undefined" @input="quitarError('stock')" />
          <p v-if="errores.stock" class="field__error">{{ errores.stock }}</p>
        </div>

        <div class="field field--full">
          <label for="f-img">Imagen del modelo</label>
          <input id="f-img" ref="inputImagen" type="file" accept="image/png,image/jpeg,image/webp" @change="elegirImagen" />
          <p class="muted">PNG, JPG o WebP — el mismo formato para todos los equipos.</p>
          <div v-if="form.img" class="field__preview">
            <img :src="form.img" :alt="`Vista previa de ${form.nombre || 'el equipo'}`" />
          </div>
          <button v-if="form.img" class="btn btn--sm" type="button" @click="quitarImagen">Quitar imagen</button>
        </div>
      </div>

      <footer class="sheet__foot">
        <button class="btn" type="button" @click="cerrarModal">Cancelar</button>
        <button class="btn btn--primary" type="submit">{{ editando ? 'Guardar cambios' : 'Agregar producto' }}</button>
      </footer>
    </form>
  </dialog>
</template>
