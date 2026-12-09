import { useState } from 'react'
import { Link } from 'react-router-dom'
import { listarCuentas } from '../servicios/datos.js'
import { aBolivianos, aCentavos, formatoBs } from '../modulos/dinero.js'
import { useCarga } from '../componentes/useCarga.js'
import Aviso from '../componentes/Aviso.jsx'

export default function Deudas() {
  const { datos, cargando, error } = useCarga(listarCuentas)
  const [busqueda, setBusqueda] = useState('')
  const [soloDeuda, setSoloDeuda] = useState(false)

  const filtro = busqueda.toLowerCase()
  const visibles = datos.filter((c) =>
    `${c.ru} ${c.nombres} ${c.apellidos} ${c.casillero}`.toLowerCase().includes(filtro)
    && (!soloDeuda || Number(c.deuda) > 0))
  const total = aBolivianos(visibles.reduce((suma, c) => suma + aCentavos(c.deuda), 0))

  return (
    <>
      <h1>Deudas pendientes</h1>
      <div className="filtros">
        <input className="buscador" placeholder="Buscar por RU, nombre o casillero" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <label><input type="checkbox" checked={soloDeuda} onChange={(e) => setSoloDeuda(e.target.checked)} /> Solo con deuda</label>
      </div>
      <Aviso aviso={error && { tipo: 'error', texto: error }} />
      <p className="resumen">Total pendiente: <strong>{formatoBs(total)}</strong></p>
      {cargando ? <p>Cargando…</p> : (
        <div className="tabla">
          <table>
            <thead><tr><th>Estudiante</th><th>Casillero</th><th>Meses</th><th>Cargado</th><th>Pagado</th><th>Deuda</th><th></th></tr></thead>
            <tbody>
              {visibles.map((c) => (
                <tr key={c.alquiler_id}>
                  <td>{c.apellidos}, {c.nombres}<br /><small>RU {c.ru}</small></td>
                  <td>{c.casillero}{c.fecha_fin && <small> (finalizado)</small>}</td>
                  <td>{c.meses}</td>
                  <td>{formatoBs(c.cargado)}</td>
                  <td>{formatoBs(c.pagado)}</td>
                  <td><span className={`etiqueta ${Number(c.deuda) > 0 ? 'deuda' : 'ok'}`}>{formatoBs(c.deuda)}</span></td>
                  <td>{Number(c.deuda) > 0 && <Link to={`/pagos?alquiler=${c.alquiler_id}`}>Cobrar</Link>}</td>
                </tr>
              ))}
              {visibles.length === 0 && <tr><td colSpan="7">No hay alquileres que mostrar.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
