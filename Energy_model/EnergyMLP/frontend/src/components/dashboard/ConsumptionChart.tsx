
import { useState } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts'
import { ChartNoAxesCombined } from 'lucide-react'

// Estructura de datos que recibiremos desde FastAPI
export interface ConsumptionPoint {
  fecha: string
  realKwh: number | null
  predichoKwh: number | null
}

interface ConsumptionChartProps {
  data: ConsumptionPoint[]
  loading?: boolean
}

function formatearFecha(fecha: string) {
  const valor = new Date(fecha)

  if (Number.isNaN(valor.getTime())) {
    return fecha
  }

  return valor.toLocaleString('es-CO', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ConsumptionChart({
  data,
  loading = false,
}: ConsumptionChartProps) {
  const [horas, setHoras] = useState<24 | 48>(24)

  const datosVisibles = data.slice(-horas)

  return (
    <section className="
      rounded-2xl border border-slate-800
      bg-slate-800/50 p-6
    ">
      {/* Encabezado */}
      <div className="
        mb-6 flex flex-col gap-4
        sm:flex-row sm:items-center sm:justify-between
      ">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Consumo eléctrico y predicciones
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Comparación del consumo real frente a la MLP
          </p>
        </div>

        {/* Filtros */}
        <div className="
          flex w-fit rounded-xl border
          border-slate-700 bg-slate-900 p-1
        ">
          {([24, 48] as const).map((opcion) => (
            <button
              key={opcion}
              type="button"
              disabled={data.length === 0 || loading}
              onClick={() => setHoras(opcion)}
              className={`
                rounded-lg px-4 py-2 text-xs
                font-medium transition-colors
                disabled:cursor-not-allowed
                ${horas === opcion
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'text-slate-400 hover:text-white'}
              `}
            >
              {opcion} horas
            </button>
          ))}
        </div>
      </div>

      {/* Área principal */}
      <div className="h-90 w-full">

        {loading ? (
          <div className="
            h-full animate-pulse rounded-xl
            bg-slate-700/20
          "/>
        ) : datosVisibles.length === 0 ? (
          <div className="
            flex h-full flex-col items-center
            justify-center rounded-xl
            border border-dashed border-slate-700
            bg-slate-900/30 px-6 text-center
          ">
            <ChartNoAxesCombined
              size={42}
              className="mb-4 text-slate-500"
            />

            <p className="font-medium text-slate-300">
              Esperando datos de consumo
            </p>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Las gráficas se mostrarán cuando conectemos
              el backend FastAPI con el dataset y la MLP.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={datosVisibles}
              margin={{ top: 10, right: 16, left: 0, bottom: 10 }}
            >
              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 5"
                vertical={false}
              />

              <XAxis
                dataKey="fecha"
                tickFormatter={formatearFecha}
                stroke="#94A3B8"
                fontSize={11}
                minTickGap={30}
                tickLine={false}
              />

              <YAxis
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={[0, 'auto']}
                width={48}
              />

              <Tooltip
                labelFormatter={(valor) =>
                  formatearFecha(String(valor))
                }
                formatter={(valor) =>
                  valor == null
                    ? '—'
                    : `${Number(valor).toFixed(3)} kWh`
                }
                contentStyle={{
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: 12,
                  color: '#F8FAFC',
                }}
              />

              <Legend verticalAlign="top" height={40} />

              <Line
                name="Consumo real"
                type="monotone"
                dataKey="realKwh"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={false}
                connectNulls={false}
              />

              <Line
                name="Predicción MLP"
                type="monotone"
                dataKey="predichoKwh"
                stroke="#F59E0B"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={false}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-4 border-t border-slate-700/50 pt-4">
        <p className="text-xs text-slate-500">
          Unidad: kWh · Fechas estimadas en UTC
        </p>
      </div>
    </section>
  )
}
