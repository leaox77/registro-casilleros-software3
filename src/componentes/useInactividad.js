import { useEffect } from 'react'

// REQ-S03: cierra la sesión tras 15 minutos sin actividad.
export function useInactividad(activo, alExpirar, ms = 15 * 60 * 1000) {
  useEffect(() => {
    if (!activo) return undefined
    let temporizador
    const reiniciar = () => {
      clearTimeout(temporizador)
      temporizador = setTimeout(alExpirar, ms)
    }
    const eventos = ['pointerdown', 'keydown', 'scroll']
    eventos.forEach((e) => window.addEventListener(e, reiniciar))
    reiniciar()
    return () => {
      clearTimeout(temporizador)
      eventos.forEach((e) => window.removeEventListener(e, reiniciar))
    }
  }, [activo, alExpirar, ms])
}
