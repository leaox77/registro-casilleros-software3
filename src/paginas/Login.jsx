import { useState } from 'react'
import { supabase } from '../servicios/supabase.js'
import Campo from '../componentes/Campo.jsx'
import Aviso from '../componentes/Aviso.jsx'

export default function Login() {
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [aviso, setAviso] = useState(null)
  const [enviando, setEnviando] = useState(false)

  async function entrar(ev) {
    ev.preventDefault()
    setEnviando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: correo, password: clave })
    setEnviando(false)
    if (error) setAviso({ tipo: 'error', texto: 'Correo o contraseña incorrectos.' })
  }

  return (
    <main className="centro">
      <form className="tarjeta" onSubmit={entrar}>
        <h1>Control de casilleros</h1>
        <p>Ingreso del encargado</p>
        <Campo etiqueta="Correo">
          <input type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </Campo>
        <Campo etiqueta="Contraseña">
          <input type="password" required value={clave} onChange={(e) => setClave(e.target.value)} />
        </Campo>
        <Aviso aviso={aviso} />
        <button disabled={enviando}>{enviando ? 'Ingresando…' : 'Iniciar sesión'}</button>
      </form>
    </main>
  )
}
