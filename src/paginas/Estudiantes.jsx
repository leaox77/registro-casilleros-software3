import { useState } from 'react'
import { listarEstudiantes, registrarEstudiante } from '../servicios/datos.js'
import { validarEstudiante } from '../modulos/validaciones.js'
import { useCarga } from '../componentes/useCarga.js'
import Campo from '../componentes/Campo.jsx'
import Aviso from '../componentes/Aviso.jsx'

const VACIO = { ru: '', ci: '', nombres: '', apellidos: '', correo: '' }
const CAMPOS = [['ru', 'RU'], ['ci', 'CI'], ['nombres', 'Nombres'], ['apellidos', 'Apellidos'], ['correo', 'Correo']]

export default function Estudiantes() {
  const { datos, cargando, error, recargar } = useCarga(listarEstudiantes)
  const [form, setForm] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState(null)
  const [busqueda, setBusqueda] = useState('')

  async function guardar(ev) {
    ev.preventDefault()
    const { ok, errores: e } = validarEstudiante(form)
    setErrores(e)
    setAviso(null)
    if (!ok) return
    try {
      await registrarEstudiante(form)
      setForm(VACIO)
      setAviso({ tipo: 'exito', texto: 'Estudiante registrado.' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message })
    }
  }

  const filtro = busqueda.toLowerCase()
  const visibles = datos.filter((d) => `${d.ru} ${d.nombres} ${d.apellidos}`.toLowerCase().includes(filtro))

  return (
    <>
      <h1>Estudiantes</h1>
      <form className="tarjeta rejilla" onSubmit={guardar} noValidate>
        {CAMPOS.map(([clave, etiqueta]) => (
          <Campo key={clave} etiqueta={etiqueta} error={errores[clave]}>
            <input value={form[clave]} onChange={(e) => setForm({ ...form, [clave]: e.target.value })} />
          </Campo>
        ))}
        <button>Registrar estudiante</button>
      </form>
      <Aviso aviso={aviso || (error && { tipo: 'error', texto: error })} />
      <input className="buscador" placeholder="Buscar por RU o nombre" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      {cargando ? <p>Cargando…</p> : (
        <div className="tabla">
          <table>
            <thead><tr><th>RU</th><th>CI</th><th>Estudiante</th><th>Correo</th></tr></thead>
            <tbody>
              {visibles.map((d) => (
                <tr key={d.id}><td>{d.ru}</td><td>{d.ci}</td><td>{d.apellidos}, {d.nombres}</td><td>{d.correo}</td></tr>
              ))}
              {visibles.length === 0 && <tr><td colSpan="4">No hay estudiantes.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
