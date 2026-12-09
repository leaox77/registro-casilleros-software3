import { useCallback, useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { configurado, supabase } from './servicios/supabase.js'
import { useInactividad } from './componentes/useInactividad.js'
import Login from './paginas/Login.jsx'
import Estudiantes from './paginas/Estudiantes.jsx'
import Casilleros from './paginas/Casilleros.jsx'
import Pagos from './paginas/Pagos.jsx'
import Deudas from './paginas/Deudas.jsx'

export default function App() {
  const [sesion, setSesion] = useState(undefined)
  const [autorizado, setAutorizado] = useState(undefined)
  const salir = useCallback(() => supabase?.auth.signOut(), [])
  useInactividad(Boolean(sesion), salir)

  useEffect(() => {
    if (!supabase) return undefined
    supabase.auth.getSession().then(({ data }) => setSesion(data.session))
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSesion(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const usuario = sesion?.user?.id
  useEffect(() => {
    setAutorizado(undefined)
    if (usuario) supabase.rpc('es_encargado').then(({ data }) => setAutorizado(data === true))
  }, [usuario])

  if (!configurado) {
    return <main className="centro"><h1>Falta configurar</h1><p>Crea el archivo .env a partir de .env.example y reinicia el servidor.</p></main>
  }
  if (sesion === undefined) return <p className="centro">Cargando…</p>
  if (!sesion) return <Login />
  if (autorizado === undefined) return <p className="centro">Verificando permisos…</p>
  if (!autorizado) {
    return (
      <main className="centro">
        <h1>Sin autorización</h1>
        <p>Esta cuenta no está habilitada como encargado.</p>
        <button onClick={salir}>Cerrar sesión</button>
      </main>
    )
  }

  return (
    <>
      <header className="barra">
        <strong>Control de casilleros</strong>
        <nav>
          <NavLink to="/estudiantes">Estudiantes</NavLink>
          <NavLink to="/casilleros">Casilleros</NavLink>
          <NavLink to="/pagos">Pagos</NavLink>
          <NavLink to="/deudas">Deudas</NavLink>
        </nav>
        <button className="secundario" onClick={salir}>Salir</button>
      </header>
      <main className="contenido">
        <Routes>
          <Route path="/estudiantes" element={<Estudiantes />} />
          <Route path="/casilleros" element={<Casilleros />} />
          <Route path="/pagos" element={<Pagos />} />
          <Route path="/deudas" element={<Deudas />} />
          <Route path="*" element={<Navigate to="/deudas" replace />} />
        </Routes>
      </main>
    </>
  )
}
