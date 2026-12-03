
import { useEffect, useState } from 'react'
import { BarChart3, Database } from 'lucide-react'

import EDAStatsCards from '../components/eda/EDAStatsCards'
import HourlyConsumptionChart from '../components/eda/HourlyConsumptionChart'
import ConsumptionDistributionChart from '../components/eda/ConsumptionDistributionChart'
import WeekdayConsumptionChart from '../components/eda/WeekdayConsumptionChart'

import {
  obtenerResumenEDA,
  type EDAResponse,
} from '../services/api'

export default function EDAPage() {

  const [datos, setDatos] = useState<EDAResponse | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarEDA() {
      try {
        setCargando(true)
        setError(null)

        const resultado = await obtenerResumenEDA(
          controlador.signal
        )

        if (!controlador.signal.aborted) {
          setDatos(resultado)
        }

      } catch (err) {
        if (!controlador.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar el análisis exploratorio'
          )
        }

      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    void cargarEDA()

    return () => controlador.abort()
  }, [])

  if (cargando) {
    return (
      <div className="space-y-5">
        <div className="
          h-28 animate-pulse rounded-2xl
          bg-slate-800/50
        " />

        <div className="
          h-80 animate-pulse rounded-2xl
          bg-slate-800/50
        " />
      </div>
    )
  }

  if (error || !datos) {
    return (
      <div
        role="alert"
        className="
          rounded-2xl border border-rose-500/20
          bg-rose-500/5 p-6
        "
      >
        <h2 className="font-semibold text-rose-400">
          No fue posible cargar el EDA
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          {error ?? 'El servidor no devolvió información.'}
        </p>

        <p className="mt-2 text-xs text-slate-500">
          Verifica que FastAPI esté funcionando
          y que /api/eda/overview responda correctamente.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Presentación del módulo */}
      <header className="
        flex items-start gap-4 rounded-2xl
        border border-cyan-500/20
        bg-cyan-500/5 p-5
      ">
        <div className="
          rounded-xl bg-cyan-500/10 p-3
          text-cyan-400
        ">
          <BarChart3 size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-white">
            Análisis Exploratorio de Datos
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Estadísticas y comportamiento histórico
            del consumo eléctrico residencial.
          </p>

          <div className="
            mt-3 flex flex-wrap items-center gap-2
            text-xs text-cyan-300
          ">
            <Database size={14} />
            <span>{datos.dataset}</span>
            <span>·</span>
            <span>{datos.resumen.registros.toLocaleString('es-CO')} registros</span>
          </div>
        </div>
      </header>

      {/* Tarjetas KPI del EDA */}
      <EDAStatsCards resumen={datos.resumen} />

      {/* Gráfica principal de 24 horas */}
      <HourlyConsumptionChart
        data={datos.consumo_por_hora}
      />

      {/* Dos gráficas inferiores */}
      <div className="
        grid grid-cols-1 gap-6 xl:grid-cols-2
      ">
        <ConsumptionDistributionChart
          data={datos.distribucion}
        />

        <WeekdayConsumptionChart
          data={datos.consumo_por_dia}
        />
      </div>

      {/* Información complementaria */}
      <section className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">
        <h2 className="font-semibold text-white">
          Información del conjunto analizado
        </h2>

        <div className="
          mt-5 grid grid-cols-1 gap-4
          sm:grid-cols-2 xl:grid-cols-4
        ">
          <div>
            <p className="text-xs text-slate-400">
              Mediana
            </p>
            <p className="mt-2 text-lg font-bold text-white">
              {datos.resumen.mediana_kWh.toFixed(3)} kWh
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Percentil
            </p>
            <p className="mt-2 text-lg font-bold text-white">
              {datos.resumen.percentil_95_kWh.toFixed(3)} kWh
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Consumo mínimo
            </p>
            <p className="mt-2 text-lg font-bold text-white">
              {datos.resumen.minimo_kWh.toFixed(3)} kWh
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              Energía total
            </p>
            <p className="mt-2 text-lg font-bold text-white">
              {datos.resumen.energia_total_kWh.toFixed(2)} kWh
            </p>
          </div>
        </div>

        <p className="mt-5 text-xs text-slate-500">
          Periodo reconstruido:
          {' '}{datos.fecha_inicio.slice(0, 10)}
          {' '}a{' '}
          {datos.fecha_fin.slice(0, 10)}.
          Los resultados corresponden a registros
          horarios con características completas.
        </p>
      </section>

    </div>
  )
}
