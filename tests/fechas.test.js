// Casos de borde de la regla de cobro mensual (REQ-D02).
import { expect, test } from 'vitest'
import { mesesCobrables } from '../src/modulos/fechas.js'

test.each([
  ['2026-12-10', '2026-12-09', 0],
  ['2026-12-10', '2026-12-10', 1],
  ['2026-01-31', '2026-02-27', 1],
  ['2026-01-31', '2026-02-28', 2],
  ['2026-11-15', '2027-01-15', 3],
])('desde %s hasta %s son %i meses', (a, b, n) => expect(mesesCobrables(a, b)).toBe(n))
