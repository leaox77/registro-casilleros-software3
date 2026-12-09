import { supabase } from './supabase.js'
import { calcularDeuda } from '../modulos/calculoDeuda.js'
import { hoyISO } from '../modulos/fechas.js'

const DUPLICADOS = {
  estudiantes_ru_key: 'Ya existe un estudiante con ese RU.',
  estudiantes_ci_key: 'Ya existe un estudiante con ese CI.',
  casilleros_numero_key: 'Ya existe un casillero con ese número.',
  un_alquiler_activo_por_casillero: 'Ese casillero ya está alquilado.',
  un_alquiler_activo_por_estudiante: 'Ese estudiante ya tiene un casillero.',
}

function revisar({ data, error }) {
  if (!error) return data
  const clave = Object.keys(DUPLICADOS).find((k) => error.message.includes(k))
  throw new Error(clave ? DUPLICADOS[clave] : error.message)
}

export const listarEstudiantes = async () =>
  revisar(await supabase.from('estudiantes').select('*').order('apellidos'))

export const registrarEstudiante = async (e) =>
  revisar(await supabase.from('estudiantes').insert({
    ru: e.ru.trim(), ci: e.ci.trim(), nombres: e.nombres.trim(),
    apellidos: e.apellidos.trim(), correo: e.correo.trim().toLowerCase(),
  }))

export const listarCasilleros = async () =>
  revisar(await supabase.from('casilleros').select('*').order('numero'))

export const registrarCasillero = async (c) =>
  revisar(await supabase.from('casilleros').insert({
    numero: Number(c.numero), ubicacion: c.ubicacion.trim(), cuota_mensual: c.cuotaMensual,
  }))

// CU-03: la deuda que se muestra la calcula el módulo calcularDeuda().
export const listarCuentas = async () => {
  const filas = revisar(await supabase.from('alquileres')
    .select('*, estudiantes(ru, nombres, apellidos), casilleros(numero), pagos(monto, fecha_pago)'))
  const hoy = hoyISO()
  return filas
    .map((a) => {
      const alquiler = { fechaInicio: a.fecha_inicio, fechaFin: a.fecha_fin, cuotaMensual: a.cuota_mensual }
      const pagos = a.pagos.map((p) => ({ monto: p.monto, fechaPago: p.fecha_pago }))
      return {
        ...calcularDeuda(alquiler, pagos, hoy), ...alquiler,
        alquiler_id: a.id, estudiante_id: a.estudiante_id, casillero_id: a.casillero_id,
        fecha_fin: a.fecha_fin, casillero: a.casilleros.numero, ...a.estudiantes,
      }
    })
    .sort((x, y) => x.apellidos.localeCompare(y.apellidos, 'es'))
}

export const asignarCasillero = async ({ estudianteId, casillero, fechaInicio }) =>
  revisar(await supabase.from('alquileres').insert({
    estudiante_id: estudianteId, casillero_id: casillero.id,
    fecha_inicio: fechaInicio, cuota_mensual: casillero.cuota_mensual,
  }))

export const finalizarAlquiler = async (id, fechaFin) =>
  revisar(await supabase.from('alquileres').update({ fecha_fin: fechaFin }).eq('id', id))

export const listarPagos = async (alquilerId) =>
  revisar(await supabase.from('pagos').select('*').eq('alquiler_id', alquilerId).order('id'))

export const registrarPago = async ({ alquilerId, monto, metodo, fechaPago, referencia }) =>
  revisar(await supabase.rpc('registrar_pago', {
    p_alquiler_id: alquilerId, p_monto: monto, p_metodo: metodo,
    p_fecha: fechaPago, p_referencia: referencia || null,
  }))
