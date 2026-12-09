import { useCallback, useEffect, useState } from 'react'

// Carga una lista y expone estado de carga, error y recarga (REQ-U03).
export function useCarga(cargar) {
  const [datos, setDatos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const recargar = useCallback(async () => {
    try {
      setDatos(await cargar())
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }, [cargar])

  useEffect(() => { recargar() }, [recargar])
  return { datos, cargando, error, recargar }
}
