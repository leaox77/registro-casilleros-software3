// Casos de borde de la regla de cobro mensual (REQ-D02).
import { expect, test } from 'vitest'
import { mesesCobrables, validarFechaInicio } from '../src/modulos/fechas.js'

test.each([
  ['2026-12-10', '2026-12-09', 0],
  ['2026-12-10', '2026-12-10', 1],
  ['2026-01-31', '2026-02-27', 1],
  ['2026-01-31', '2026-02-28', 2],
  ['2026-11-15', '2027-01-15', 3],
])('desde %s hasta %s son %i meses', (a, b, n) => expect(mesesCobrables(a, b)).toBe(n))

// Fecha de inicio del alquiler: desde hoy hasta 7 días adelante.
test.each([
  ['ayer', '2026-12-09', 'no puede ser anterior a hoy.'],
  ['hoy', '2026-12-10', null],
  ['hoy + 7', '2026-12-17', null],
  ['hoy + 8', '2026-12-18', 'no puede pasar de 7 días desde hoy.'],
  ['vacía', '', 'es obligatoria.'],
])('fecha de inicio %s (%s)', (_n, fecha, texto) => {
  const r = validarFechaInicio(fecha, '2026-12-10')
  if (texto === null) expect(r).toBeNull()
  else expect(r).toContain(texto)
})