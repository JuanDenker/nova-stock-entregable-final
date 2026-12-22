const formatoNumero = new Intl.NumberFormat('es-BO', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

// Moneda: bolívares (Bs.). Se muestra con el símbolo "Bs." para el mercado local.
export const bs = {
  format: (v) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) return 'Bs. 0'
    return `Bs. ${formatoNumero.format(v)}`
  },
}
export const num = new Intl.NumberFormat('es-US')

export const normalizar = (v) =>
  String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

// Tono (hue) estable por marca para colorear el monograma de cada tarjeta.
export function tono(texto) {
  let h = 0
  for (const c of String(texto)) h = (h * 31 + c.charCodeAt(0)) % 360
  return h
}
