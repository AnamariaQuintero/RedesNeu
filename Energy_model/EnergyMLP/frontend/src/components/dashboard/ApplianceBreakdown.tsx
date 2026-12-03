
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { ChartBar, Database } from 'lucide-react'

// Datos que recibiremos desde FastAPI
export interface CircuitConsumption {
  nombre: string
  consumoKwh: number
}

interface ApplianceBreakdownProps {
  data: CircuitConsumption[]
  loading?: boolean
}

export default function ApplianceBreakdown({
  data,
  loading = false,
}: ApplianceBreakdownProps) {

  // Validar, ordenar y seleccionar los 6 mayores consumos
  const datosValidos = data
    .filter(
      (item) =>
        Number.isFinite(item.consumoKwh) &&
        item.consumoKwh >= 0
    )
    .sort((a, b) => b.consumoKwh - a.consumoKwh)
    .slice(0, 6)

  return (
    <section className="
      h-full rounded-2xl
      border border-slate-800
      bg-slate-800/50 p-6
    ">

      {/* Encabezado */}
      <div className="mb-6 flex items-start justify-between gap-3">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Desglose energético
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Consumo por circuitos · Última hora
          </p>
        </div>

        <div className="
          rounded-xl bg-emerald-500/10 p-3
          text-emerald-400
        ">
          <ChartBar size={21} />
        </div>

      </div>

      {/* Gráfico o estado de carga */}
      {loading ? (

        <div className="
          h-80 animate-pulse rounded-xl
          bg-slate-700/20
        " />

      ) : datosValidos.length === 0 ? (

        <div className="
          flex h-80 flex-col items-center
          justify-center rounded-xl
          border border-dashed border-slate-700
          bg-slate-900/30 px-4 text-center
        ">
          <Database
            size={38}
            className="mb-4 text-slate-500"
          />

          <p className="font-medium text-slate-300">
            Sin datos de circuitos
          </p>

          <p className="mt-2 text-sm text-slate-500">
            El desglose aparecerá cuando
            conectemos FastAPI con el dataset.
          </p>
        </div>

      ) : (

        <div className="h-80 w-full">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={datosValidos}
              layout="vertical"
              margin={{
                top: 10,
                right: 12,
                left: 0,
                bottom: 10,
              }}
            >

              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 5"
                horizontal={false}
              />

              <XAxis
                type="number"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                type="category"
                dataKey="nombre"
                width={100}
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(nombre: string) =>
                  nombre.length > 15
                    ? `${nombre.slice(0, 13)}...`
                    : nombre
                }
              />

              <Tooltip
                formatter={(value) =>
                  `${Number(value).toFixed(3)} kWh`
                }
                contentStyle={{
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: 12,
                  color: '#F8FAFC',
                }}
              />

              <Bar
                name="Consumo"
                dataKey="consumoKwh"
                fill="#10B981"
                barSize={18}
                radius={[0, 6, 6, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>
      )}

      {/* Pie informativo */}
      <div className="
        mt-4 border-t border-slate-700/50 pt-4
      ">
        <p className="text-xs text-slate-500">
          Unidad: kWh · Hasta 6 circuitos de mayor consumo
        </p>
      </div>

    </section>
  )
}
