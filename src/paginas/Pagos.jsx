import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { listarCuentas, listarPagos, registrarPago } from '../servicios/datos.js'
import { METODOS, validarPago } from '../modulos/registroPago.js'
import { formatoBs } from '../modulos/dinero.js'
import { hoyISO } from '../modulos/fechas.js'
import { useCarga } from '../componentes/useCarga.js'
import Campo from '../componentes/Campo.jsx'
import Aviso from '../componentes/Aviso.jsx'

export default function Pagos() {
  const cuentas = useCarga(listarCuentas)
  const [parametros, setParametros] = useSearchParams()
  const alquilerId = parametros.get('alquiler') || ''
  const [pagos, setPagos] = useState([])
  const [form, setForm] = useState({ monto: '', metodo: 'EFECTIVO', fechaPago: hoyISO(), referencia: '' })
  const [aviso, setAviso] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const cuenta = cuentas.datos.find((c) => String(c.alquiler_id) === alquilerId)

  useEffect(() => {
    let vigente = true
    setPagos([])
    if (alquilerId) {
      listarPagos(Number(alquilerId))
        .then((p) => vigente && setPagos(p))
        .catch((e) => vigente && setAviso({ tipo: 'error', texto: e.message }))
    }
    return () => { vigente = false }
  }, [alquilerId])

  async function guardar(ev) {
    ev.preventDefault()
    const monto = form.monto.trim()
    const revision = validarPago({ ...form, fechaPago: form.fechaPago, monto, alquiler: cuenta, hoy: hoyISO(), deuda: cuenta?.deuda ?? 0 })
    if (!revision.ok) {
      setAviso({ tipo: 'error', texto: revision.error })
      return
    }
    setEnviando(true)
    try {
      const pago = await registrarPago({ ...form, monto, alquilerId: Number(alquilerId) })
      setForm({ ...form, monto: '', referencia: '' })
      setAviso({ tipo: 'exito', texto: `Pago registrado. Comprobante N.º ${pago.id}. Saldo restante: ${formatoBs(revision.saldoRestante)}.` })
      await cuentas.recargar()
      setPagos(await listarPagos(Number(alquilerId)))
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <h1>Registrar pago</h1>
      <form className="tarjeta rejilla" onSubmit={guardar} noValidate>
        <Campo etiqueta="Alquiler">
          <select value={alquilerId} onChange={(e) => { setAviso(null); setParametros(e.target.value ? { alquiler: e.target.value } : {}) }}>
            <option value="">Seleccione…</option>
            {cuentas.datos.map((c) => (
              <option key={c.alquiler_id} value={c.alquiler_id}>
                {c.ru} · {c.apellidos} · casillero {c.casillero}{c.fecha_fin ? ' (finalizado)' : ''}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Monto (Bs)">
          <input inputMode="decimal" value={form.monto} onChange={(e) => setForm({ ...form, monto: e.target.value })} />
        </Campo>
        <Campo etiqueta="Método">
          <select value={form.metodo} onChange={(e) => setForm({ ...form, metodo: e.target.value })}>
            {METODOS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Fecha de pago">
          <input type="date" min={hoyISO()} max={hoyISO()} value={form.fechaPago} onChange={(e) => setForm({ ...form, fechaPago: e.target.value })} />
        </Campo>
        <Campo etiqueta="Referencia (opcional)">
          <input value={form.referencia} onChange={(e) => setForm({ ...form, referencia: e.target.value })} />
        </Campo>
        <button disabled={enviando}>{enviando ? 'Registrando…' : 'Registrar pago'}</button>
      </form>
      <Aviso aviso={aviso || (cuentas.error && { tipo: 'error', texto: cuentas.error })} />

      {cuenta && (
        <>
          <p className="resumen">
            Deuda pendiente: <strong>{formatoBs(cuenta.deuda)}</strong> · Cargado {formatoBs(cuenta.cargado)} · Pagado {formatoBs(cuenta.pagado)}
          </p>
          <div className="tabla">
            <table>
              <thead><tr><th>Comprobante</th><th>Fecha</th><th>Método</th><th>Referencia</th><th>Monto</th></tr></thead>
              <tbody>
                {pagos.map((p) => (
                  <tr key={p.id}><td>{p.id}</td><td>{p.fecha_pago}</td><td>{p.metodo}</td><td>{p.referencia || '—'}</td><td>{formatoBs(p.monto)}</td></tr>
                ))}
                {pagos.length === 0 && <tr><td colSpan="5">Sin pagos registrados.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}