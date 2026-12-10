import { useState } from 'react'
import {
  asignarCasillero, finalizarAlquiler, listarCasilleros, listarCuentas, listarEstudiantes, registrarCasillero,
} from '../servicios/datos.js'
import { validarCasillero } from '../modulos/validaciones.js'
import { formatoBs } from '../modulos/dinero.js'
import { hoyISO, sumarDias, validarFechaInicio, DIAS_MAX_ADELANTE } from '../modulos/fechas.js'
import { useCarga } from '../componentes/useCarga.js'
import Campo from '../componentes/Campo.jsx'
import Aviso from '../componentes/Aviso.jsx'

const VACIO = { numero: '', ubicacion: '', cuotaMensual: '' }

export default function Casilleros() {
  const casilleros = useCarga(listarCasilleros)
  const estudiantes = useCarga(listarEstudiantes)
  const cuentas = useCarga(listarCuentas)
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [alquiler, setAlquiler] = useState({ estudianteId: '', casilleroId: '', fechaInicio: hoyISO() })
  const [aviso, setAviso] = useState(null)

  const activos = cuentas.datos.filter((c) => !c.fecha_fin)
  const libres = casilleros.datos.filter((c) => !activos.some((a) => a.casillero_id === c.id))
  const sinCasillero = estudiantes.datos.filter((e) => !activos.some((a) => a.estudiante_id === e.id))

  async function ejecutar(accion, mensaje) {
    setAviso(null)
    try {
      await accion()
      setAviso({ tipo: 'exito', texto: mensaje })
      await Promise.all([casilleros.recargar(), cuentas.recargar()])
      return true
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message })
      return false
    }
  }

  async function guardar(ev) {
    ev.preventDefault()
    const { ok, errores: e } = validarCasillero(form)
    setErrores(e)
    if (ok && await ejecutar(() => registrarCasillero(form), 'Casillero registrado.')) setForm(VACIO)
  }

  async function asignar(ev) {
    ev.preventDefault()
    const casillero = libres.find((c) => String(c.id) === alquiler.casilleroId)
    const errorFecha = validarFechaInicio(alquiler.fechaInicio)
    if (!casillero || !alquiler.estudianteId || errorFecha) {
      setAviso({ tipo: 'error', texto: errorFecha || 'Seleccione estudiante, casillero y fecha de inicio.' })
      return
    }
    const hecho = await ejecutar(
      () => asignarCasillero({ estudianteId: Number(alquiler.estudianteId), casillero, fechaInicio: alquiler.fechaInicio }),
      'Casillero asignado.',
    )
    if (hecho) setAlquiler({ ...alquiler, estudianteId: '', casilleroId: '' })
  }

  function finalizar(cuenta) {
    // REQ-U02: confirmación antes de una acción que no se puede deshacer.
    if (window.confirm(`¿Finalizar el alquiler del casillero ${cuenta.casillero}?`)) {
      ejecutar(() => finalizarAlquiler(cuenta.alquiler_id, hoyISO()), 'Alquiler finalizado.')
    }
  }

  return (
    <>
      <h1>Casilleros</h1>
      <form className="tarjeta rejilla" onSubmit={guardar} noValidate>
        <Campo etiqueta="Número" error={errores.numero}>
          <input inputMode="numeric" value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} />
        </Campo>
        <Campo etiqueta="Ubicación" error={errores.ubicacion}>
          <input value={form.ubicacion} onChange={(e) => setForm({ ...form, ubicacion: e.target.value })} />
        </Campo>
        <Campo etiqueta="Cuota mensual (Bs)" error={errores.cuotaMensual}>
          <input inputMode="decimal" value={form.cuotaMensual} onChange={(e) => setForm({ ...form, cuotaMensual: e.target.value })} />
        </Campo>
        <button>Registrar casillero</button>
      </form>

      <h2>Asignar casillero</h2>
      <form className="tarjeta rejilla" onSubmit={asignar} noValidate>
        <Campo etiqueta="Estudiante">
          <select value={alquiler.estudianteId} onChange={(e) => setAlquiler({ ...alquiler, estudianteId: e.target.value })}>
            <option value="">Seleccione…</option>
            {sinCasillero.map((e) => <option key={e.id} value={e.id}>{e.ru} · {e.apellidos}, {e.nombres}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Casillero libre">
          <select value={alquiler.casilleroId} onChange={(e) => setAlquiler({ ...alquiler, casilleroId: e.target.value })}>
            <option value="">Seleccione…</option>
            {libres.map((c) => <option key={c.id} value={c.id}>N.º {c.numero} · {formatoBs(c.cuota_mensual)}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Fecha de inicio">
          <input type="date" min={hoyISO()} max={sumarDias(hoyISO(), DIAS_MAX_ADELANTE)} value={alquiler.fechaInicio} onChange={(e) => setAlquiler({ ...alquiler, fechaInicio: e.target.value })} />
        </Campo>
        <button>Asignar</button>
      </form>
      <Aviso aviso={aviso || (casilleros.error && { tipo: 'error', texto: casilleros.error })} />

      {casilleros.cargando ? <p>Cargando…</p> : (
        <div className="tabla">
          <table>
            <thead><tr><th>N.º</th><th>Ubicación</th><th>Cuota</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {casilleros.datos.map((c) => {
                const activo = activos.find((a) => a.casillero_id === c.id)
                return (
                  <tr key={c.id}>
                    <td>{c.numero}</td><td>{c.ubicacion}</td><td>{formatoBs(c.cuota_mensual)}</td>
                    <td>{activo ? `Alquilado a ${activo.nombres} ${activo.apellidos}` : <span className="etiqueta ok">Libre</span>}</td>
                    <td>{activo && <button className="secundario" onClick={() => finalizar(activo)}>Finalizar alquiler</button>}</td>
                  </tr>
                )
              })}
              {casilleros.datos.length === 0 && <tr><td colSpan="5">No hay casilleros.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}