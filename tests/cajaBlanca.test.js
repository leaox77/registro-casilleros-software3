// Pruebas de caja blanca: un caso por cada camino básico (McCabe).
import { describe, expect, test } from 'vitest'
import { validarPago } from '../src/modulos/registroPago.js'
import { calcularDeuda } from '../src/modulos/calculoDeuda.js'

const alq = { fechaInicio: '2026-12-01', cuotaMensual: 20 }
const corte = '2026-12-08'
const pago = (monto, fechaPago = '2026-12-02') => ({ monto, fechaPago })

describe('Registro de pago · V(G) = 8', () => {
  const base = { alquiler: alq, monto: '10', metodo: 'QR', fechaPago: corte, hoy: corte, deuda: 20 }
  test.each([
    ['CB-RP-01  1-2-16', { alquiler: null }, 'alquiler'],
    ['CB-RP-02  1-3-4-16', { monto: 'abc' }, 'decimales'],
    ['CB-RP-03  1-3-5-6-16', { monto: '0' }, 'mayor a cero'],
    ['CB-RP-04  1-3-5-7-8-16', { metodo: 'CHEQUE' }, 'Método'],
    ['CB-RP-05  1-3-5-7-9-10-16', { fechaPago: '2026-12-09' }, 'futura'],
    ['CB-RP-06  1-3-5-7-9-11-12-16', { deuda: 0 }, 'no tiene deuda'],
    ['CB-RP-07  1-3-5-7-9-11-13-14-16', { monto: '25' }, 'supera'],
  ])('%s', (_n, cambio, texto) => {
    const r = validarPago({ ...base, ...cambio })
    expect(r.ok).toBe(false)
    expect(r.error).toContain(texto)
  })
  test('CB-RP-08  1-3-5-7-9-11-13-15-16', () => expect(validarPago(base)).toEqual({ ok: true, saldoRestante: 10 }))
})

describe('Cálculo de deuda · V(G) = 6', () => {
  test('CB-CD-01  1-2-13', () => expect(calcularDeuda(null, [], corte)).toEqual({ ok: false, error: 'ALQUILER_INEXISTENTE' }))
  test('CB-CD-02  1-3-4-8-9-13', () => expect(calcularDeuda(alq, [], corte)).toMatchObject({ deuda: 20, estado: 'CON_DEUDA' }))
  test('CB-CD-03  1-3-4-5-6-7-4-8-9-13', () => expect(calcularDeuda(alq, [pago(5)], corte)).toMatchObject({ deuda: 15, pagado: 5 }))
  test('CB-CD-04  1-3-4-5-7-4-8-9-13', () =>
    expect(calcularDeuda(alq, [pago(5, '2026-12-20')], corte)).toMatchObject({ deuda: 20, pagado: 0 }))
  test('CB-CD-05  1-3-4-5-6-7-4-8-10-12-13', () => expect(calcularDeuda(alq, [pago(20)], corte)).toMatchObject({ estado: 'AL_DIA' }))
  test('CB-CD-06  1-3-4-5-6-7-4-8-10-11-13', () =>
    expect(calcularDeuda(alq, [pago(25)], corte)).toMatchObject({ saldoAFavor: 5, estado: 'SALDO_A_FAVOR' }))
})
