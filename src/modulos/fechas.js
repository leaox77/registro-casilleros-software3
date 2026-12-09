// Fechas como texto 'AAAA-MM-DD': se comparan sin problemas de zona horaria.
export function hoyISO(ahora = new Date()) {
  const m = String(ahora.getMonth() + 1).padStart(2, '0')
  const d = String(ahora.getDate()).padStart(2, '0')
  return `${ahora.getFullYear()}-${m}-${d}`
}

export function menorFecha(a, b) {
  if (b && b < a) return b
  return a
}

// REQ-D02: cada mes iniciado se cobra completo, desde la fecha de inicio.
export function mesesCobrables(inicio, corte) {
  if (corte < inicio) return 0
  const [a1, m1, d1] = inicio.split('-').map(Number)
  const [a2, m2, d2] = corte.split('-').map(Number)
  const diferencia = (a2 - a1) * 12 + (m2 - m1)
  const ultimoDia = new Date(a2, m2, 0).getDate()
  const diaCobro = Math.min(d1, ultimoDia)
  return d2 >= diaCobro ? diferencia + 1 : diferencia
}
