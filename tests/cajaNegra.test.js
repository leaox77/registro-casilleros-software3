// Pruebas de caja negra: partición de equivalencia y valores límite (solo entradas y salidas).
import { describe, expect, test } from 'vitest'
import { validarCasillero, validarEstudiante } from '../src/modulos/validaciones.js'
import { validarPago } from '../src/modulos/registroPago.js'
import { calcularDeuda } from '../src/modulos/calculoDeuda.js'

const est = { ru: '1700001', ci: '9000001', nombres: 'Ana', apellidos: 'Quispe', correo: 'ana@umsa.bo' }
const cas = { numero: '12', ubicacion: 'Bloque A', cuotaMensual: '20.00' }
const alq = { fechaInicio: '2026-10-15', cuotaMensual: 20 }
const pago = { alquiler: alq, monto: '20', metodo: 'EFECTIVO', fechaPago: '2026-12-08', hoy: '2026-12-08', deuda: 60 }

describe('RF1 Registrar estudiante', () => {
  test.each([
    ['CN-01 datos válidos', {}, true],
    ['CN-02 RU de 5 dígitos', { ru: '12345' }, false],
    ['CN-03 RU de 6 dígitos', { ru: '123456' }, true],
    ['CN-04 RU de 9 dígitos', { ru: '123456789' }, false],
    ['CN-05 correo sin @', { correo: 'ana.umsa.bo' }, false],
  ])('%s', (_n, cambio, ok) => expect(validarEstudiante({ ...est, ...cambio }).ok).toBe(ok))
})

describe('RF4 Registrar casillero', () => {
  test.each([
    ['CN-06 cuota 0.99', { cuotaMensual: '0.99' }, false],
    ['CN-07 cuota 1.00', { cuotaMensual: '1.00' }, true],
    ['CN-08 cuota 500.00', { cuotaMensual: '500.00' }, true],
    ['CN-09 cuota 500.01', { cuotaMensual: '500.01' }, false],
    ['CN-10 número 0', { numero: '0' }, false],
  ])('%s', (_n, cambio, ok) => expect(validarCasillero({ ...cas, ...cambio }).ok).toBe(ok))
})

describe('RF2 Registrar pago (deuda Bs 60)', () => {
  test('CN-11 pago parcial 20', () => expect(validarPago(pago)).toEqual({ ok: true, saldoRestante: 40 }))
  test('CN-12 pago total 60', () => expect(validarPago({ ...pago, monto: '60' })).toEqual({ ok: true, saldoRestante: 0 }))
  test.each([
    ['CN-13 monto 60.01', { monto: '60.01' }, 'El monto supera la deuda pendiente.'],
    ['CN-14 monto 0', { monto: '0' }, 'El monto debe ser mayor a cero.'],
    ['CN-15 monto 10.005', { monto: '10.005' }, 'El monto debe ser un número con máximo 2 decimales.'],
    ['CN-16 fecha futura', { fechaPago: '2026-12-09' }, 'La fecha de pago es obligatoria y no puede ser futura.'],
  ])('%s', (_n, cambio, error) => expect(validarPago({ ...pago, ...cambio })).toEqual({ ok: false, error }))
})

describe('RF3 Consultar deuda pendiente', () => {
  test('CN-17 un día antes del tercer mes', () => expect(calcularDeuda(alq, [], '2026-12-14').deuda).toBe(40))
  test('CN-18 día en que inicia el tercer mes', () => expect(calcularDeuda(alq, [], '2026-12-15').deuda).toBe(60))
  test('CN-19 todo pagado', () =>
    expect(calcularDeuda(alq, [{ monto: 60, fechaPago: '2026-12-01' }], '2026-12-15')).toMatchObject({ deuda: 0, estado: 'AL_DIA' }))
  test('CN-20 exactitud con centavos (3 × 20.10)', () => {
    const pagos = [{ monto: 20.1, fechaPago: '2026-11-01' }, { monto: 40.2, fechaPago: '2026-12-01' }]
    expect(calcularDeuda({ ...alq, cuotaMensual: 20.1 }, pagos, '2026-12-15')).toMatchObject({ cargado: 60.3, deuda: 0, saldoAFavor: 0 })
  })
})
