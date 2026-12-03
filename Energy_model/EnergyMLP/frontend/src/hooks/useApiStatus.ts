
import { useEffect, useState } from 'react'
import { verificarConexion } from '../services/api'

export function useApiStatus() {
  const [conectado, setConectado] = useState(false)
  const [modeloCargado, setModeloCargado] = useState(false)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true

    async function comprobar() {
      try {
        const datos = await verificarConexion()

        if (!activo) return

        setConectado(datos.status === 'ok')
        setModeloCargado(datos.model_loaded)
      } catch {
        if (!activo) return

        setConectado(false)
        setModeloCargado(false)
      } finally {
        if (activo) setCargando(false)
      }
    }

    comprobar()

    // Consultar el estado cada 15 segundos
    const intervalo = setInterval(comprobar, 15000)

    return () => {
      activo = false
      clearInterval(intervalo)
    }
  }, [])

  return { conectado, modeloCargado, cargando }
}
