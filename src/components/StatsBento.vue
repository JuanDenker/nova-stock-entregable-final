<script setup>
import { useStore } from '../composables/useStore'
import { bs, num } from '../utils'

const { stats } = useStore()
const pct = (n) => (stats.value.total ? (n / stats.value.total) * 100 : 0)
</script>

<template>
  <section class="bento" aria-label="Resumen del inventario">
    <article class="tile tile--hero">
      <p class="tile__label">Valor del inventario</p>
      <p class="tile__value tile__value--hero">{{ bs.format(stats.valor) }}</p>
      <p class="tile__hint">Suma de precio × stock de todos los equipos</p>
    </article>

    <article class="tile">
      <p class="tile__label">Modelos</p>
      <p class="tile__value">{{ num.format(stats.total) }}</p>
      <p class="tile__hint">en catálogo</p>
    </article>

    <article class="tile">
      <p class="tile__label">Unidades</p>
      <p class="tile__value">{{ num.format(stats.unidades) }}</p>
      <p class="tile__hint">listas para vender</p>
    </article>

    <article class="tile tile--health">
      <div class="health__head">
        <p class="tile__label">Salud del stock</p>
        <p class="tile__hint">
          {{ stats.bajos + stats.agotados === 0 ? 'Todo en orden' : `${stats.bajos + stats.agotados} requieren atención` }}
        </p>
      </div>
      <div class="health__bar" role="img" :aria-label="`${stats.ok} disponibles, ${stats.bajos} con stock bajo, ${stats.agotados} agotados`">
        <i class="seg seg--ok" :style="{ width: pct(stats.ok) + '%' }"></i>
        <i class="seg seg--bajo" :style="{ width: pct(stats.bajos) + '%' }"></i>
        <i class="seg seg--agotado" :style="{ width: pct(stats.agotados) + '%' }"></i>
      </div>
      <ul class="legend">
        <li><span class="swatch swatch--ok"></span>Disponibles <b>{{ stats.ok }}</b></li>
        <li><span class="swatch swatch--bajo"></span>Stock bajo <b>{{ stats.bajos }}</b></li>
        <li><span class="swatch swatch--agotado"></span>Agotados <b>{{ stats.agotados }}</b></li>
      </ul>
    </article>
  </section>
</template>
