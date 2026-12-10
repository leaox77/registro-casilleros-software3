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

// REQ-D02: la fecha de inicio del alquiler va desde hoy hasta 7 días adelante.
export const DIAS_MAX_ADELANTE = 7

export function sumarDias(fechaISO, dias) {
  const [a, m, d] = fechaISO.split('-').map(Number)
  return hoyISO(new Date(a, m - 1, d + dias))
}

export function validarFechaInicio(fecha, hoy = hoyISO()) {
  if (!fecha) return 'La fecha de inicio es obligatoria.'
  if (fecha < hoy) return 'La fecha de inicio no puede ser anterior a hoy.'
  if (fecha > sumarDias(hoy, DIAS_MAX_ADELANTE)) {
    return `La fecha de inicio no puede pasar de ${DIAS_MAX_ADELANTE} días desde hoy.`
  }
  return null
}