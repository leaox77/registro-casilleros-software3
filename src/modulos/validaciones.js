// Validaciones de entrada (REQ-S04). La base de datos repite estas reglas.
import { FORMATO_MONTO } from './dinero.js'

const NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]{2,60}$/
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const resultado = (errores) => ({ ok: Object.keys(errores).length === 0, errores })

export function validarEstudiante({ ru = '', ci = '', nombres = '', apellidos = '', correo = '' }) {
  const e = {}
  if (!/^\d{6,8}$/.test(ru.trim())) e.ru = 'El RU debe tener entre 6 y 8 dígitos.'
  if (!/^\d{5,10}(-[0-9A-Z]{1,2})?$/.test(ci.trim())) e.ci = 'CI no válido (5 a 10 dígitos).'
  if (!NOMBRE.test(nombres.trim())) e.nombres = 'Nombres: solo letras, de 2 a 60 caracteres.'
  if (!NOMBRE.test(apellidos.trim())) e.apellidos = 'Apellidos: solo letras, de 2 a 60 caracteres.'
  if (!CORREO.test(correo.trim())) e.correo = 'Correo electrónico no válido.'
  return resultado(e)
}

export function validarCasillero({ numero = '', ubicacion = '', cuotaMensual = '' }) {
  const e = {}
  const n = Number(numero)
  if (!Number.isInteger(n) || n < 1 || n > 999) e.numero = 'El número debe ser un entero entre 1 y 999.'
  if (ubicacion.trim().length < 3) e.ubicacion = 'Indique la ubicación (mínimo 3 caracteres).'
  const cuota = String(cuotaMensual).trim()
  if (!FORMATO_MONTO.test(cuota) || Number(cuota) < 1 || Number(cuota) > 500) {
    e.cuotaMensual = 'La cuota debe estar entre Bs 1.00 y Bs 500.00.'
  }
  return resultado(e)
}
