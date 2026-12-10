// Módulo McCabe 1 · Registro de pago (CU-02, REQ-F02). Los números son los nodos del grafo de flujo.
import { FORMATO_MONTO, aCentavos, aBolivianos } from './dinero.js'

export const METODOS = ['EFECTIVO', 'QR', 'TRANSFERENCIA']

// REQ-D03: el pago solo se puede registrar con la fecha de hoy (ni anterior ni futura).
const fechaValida = (fecha, hoy) => Boolean(fecha) && fecha === hoy

export function validarPago({ alquiler, monto, metodo, fechaPago, hoy, deuda }) {
  if (!alquiler) {                                                          // 1
    return { ok: false, error: 'El estudiante no tiene un alquiler.' }      // 2
  }
  if (!FORMATO_MONTO.test(String(monto))) {                                 // 3
    return { ok: false, error: 'El monto debe ser un número con máximo 2 decimales.' } // 4
  }
  const centavos = aCentavos(monto)                                         // 5
  if (centavos <= 0) {                                                      // 5
    return { ok: false, error: 'El monto debe ser mayor a cero.' }          // 6
  }
  if (!METODOS.includes(metodo)) {                                          // 7
    return { ok: false, error: 'Método de pago no válido.' }                // 8
  }
  if (!fechaValida(fechaPago, hoy)) {                                       // 9
    return { ok: false, error: 'La fecha de pago debe ser la de hoy.' } // 10
  }
  const pendiente = aCentavos(deuda)                                        // 11
  if (pendiente <= 0) {                                                     // 11
    return { ok: false, error: 'El alquiler no tiene deuda pendiente.' }    // 12
  }
  if (centavos > pendiente) {                                               // 13
    return { ok: false, error: 'El monto supera la deuda pendiente.' }      // 14
  }
  return { ok: true, saldoRestante: aBolivianos(pendiente - centavos) }     // 15
}                                                                           // 16