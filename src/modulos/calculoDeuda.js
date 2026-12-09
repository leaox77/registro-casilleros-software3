// Módulo McCabe 2 · Cálculo de deuda (CU-03, REQ-F03). Los números son los nodos del grafo de flujo.
import { aCentavos, aBolivianos } from './dinero.js'
import { menorFecha, mesesCobrables } from './fechas.js'

export function calcularDeuda(alquiler, pagos, fechaCorte) {
  if (!alquiler) {                                            // 1
    return { ok: false, error: 'ALQUILER_INEXISTENTE' }       // 2
  }
  const corte = menorFecha(fechaCorte, alquiler.fechaFin)     // 3
  const meses = mesesCobrables(alquiler.fechaInicio, corte)
  const cargado = meses * aCentavos(alquiler.cuotaMensual)
  let pagado = 0

  for (const pago of pagos) {                                 // 4
    if (pago.fechaPago <= fechaCorte) {                       // 5
      pagado += aCentavos(pago.monto)                         // 6
    }                                                         // 7
  }

  const saldo = cargado - pagado                              // 8
  const resumen = { ok: true, meses, cargado: aBolivianos(cargado), pagado: aBolivianos(pagado) }

  if (saldo > 0) {                                            // 8
    return { ...resumen, deuda: aBolivianos(saldo), saldoAFavor: 0, estado: 'CON_DEUDA' }       // 9
  }
  if (saldo < 0) {                                            // 10
    return { ...resumen, deuda: 0, saldoAFavor: aBolivianos(-saldo), estado: 'SALDO_A_FAVOR' }  // 11
  }
  return { ...resumen, deuda: 0, saldoAFavor: 0, estado: 'AL_DIA' }                             // 12
}                                                             // 13
