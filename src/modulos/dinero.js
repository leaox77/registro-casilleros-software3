// RNF1 Exactitud financiera: todo cálculo se hace en centavos (enteros).
export const FORMATO_MONTO = /^\d+(\.\d{1,2})?$/
export const aCentavos = (valor) => Math.round(Number(valor) * 100)
export const aBolivianos = (centavos) => centavos / 100
export const formatoBs = (valor) => `Bs ${Number(valor).toFixed(2)}`
