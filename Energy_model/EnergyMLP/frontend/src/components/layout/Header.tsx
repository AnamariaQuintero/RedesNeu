
import { useLocation } from 'react-router'

import {
  BrainCircuit,
  Wifi,
  WifiOff,
  Activity,
} from 'lucide-react'

import { useApiStatus } from '../../hooks/useApiStatus'

// Información de cada módulo
const paginas = {
  '/dashboard': {
    titulo: 'Dashboard Principal',
    descripcion: 'Monitoreo y predicción energética residencial',
  },
  '/simulador': {
    titulo: 'Simulador Interactivo',
    descripcion: 'Simulación de escenarios y predicciones con MLP',
  },
  '/explorador': {
    titulo: 'Explorador de Datos',
    descripcion: 'Análisis de variables y consumo eléctrico',
  },
  '/entrenamiento': {
    titulo: 'Arquitectura y Entrenamiento',
    descripcion: 'Configuración y rendimiento de los modelos MLP',
  },
  '/historial': {
    titulo: 'Historial y Logs',
    descripcion: 'Registro de inferencias y actividad del sistema',
  },
}

export default function Header() {
  const location = useLocation()
  const { conectado, modeloCargado, cargando } = useApiStatus()
  // Obtener información según la ruta
  const pagina =
    paginas[location.pathname as keyof typeof paginas]
    ?? paginas['/dashboard']

  return (
    <header className="
      border-b border-slate-800
      bg-[#0F172A] px-6 py-5
      lg:px-8
    ">
      
      <div className="
        flex flex-col gap-5
        xl:flex-row xl:items-center xl:justify-between
      ">

        {/* Título dinámico */}
        <div className="pl-12 lg:pl-0">
          <div className="mb-2 flex items-center gap-2">
            <Activity
              size={16}
              className="text-emerald-400"
            />
            <span className="
              text-xs font-semibold uppercase
              tracking-widest text-emerald-400
            ">
              Energy Intelligence
            </span>
          </div>

          <h1 className="
            text-2xl font-bold text-white
            lg:text-3xl
          ">
            {pagina.titulo}
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            {pagina.descripcion}
          </p>
        </div>

        {/* Estado del sistema */}
        <div className="
          flex flex-wrap items-center gap-3
        ">

          
          {/* Estado de la API */}
          <div className={`
            flex items-center gap-2 rounded-xl border px-4 py-3
            ${conectado
              ? 'border-emerald-500/20 bg-emerald-500/10'
              : 'border-amber-500/20 bg-amber-500/10'}
          `}>
            {conectado ? (
              <Wifi size={17} className="text-emerald-400" />
            ) : (
              <WifiOff size={17} className="text-amber-400" />
            )}

            <span className={
              conectado ? 'text-xs text-emerald-400'
                        : 'text-xs text-amber-400'
            }>
              {cargando
                ? 'Verificando API...'
                : conectado
                  ? 'API conectada'
                  : 'API desconectada'}
            </span>
          </div>

          {/* Estado de la red neuronal */}
          <div className="
            flex items-center gap-2 rounded-xl
            border border-slate-700 bg-slate-800 px-4 py-3
          ">
            <BrainCircuit size={17} className="text-cyan-400" />

            <span className="text-xs text-slate-300">
              {modeloCargado ? 'MLP cargada' : 'MLP sin cargar'}
            </span>
          </div>


        </div>

      </div>
      
    </header>
  )
}
