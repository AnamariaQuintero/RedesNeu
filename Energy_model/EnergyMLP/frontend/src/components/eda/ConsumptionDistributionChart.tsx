
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import type {
  EDADistribucion
} from '../../services/api'

interface Props {
  data: EDADistribucion[]
}

export default function ConsumptionDistributionChart({
  data
}: Props) {

  return (
    <section className="
      min-w-0 rounded-2xl border border-slate-800
      bg-slate-800/50 p-6
    ">
      <h2 className="text-lg font-semibold text-white">
        Distribución del consumo
      </h2>

      <p className="mt-1 text-sm text-slate-400">
        Frecuencia de los niveles de consumo horario
      </p>

      <div className="mt-8 h-72 w-full">

        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barCategoryGap={1}>
            <CartesianGrid
              stroke="#334155"
              strokeDasharray="3 4"
              vertical={false}
            />

            <XAxis
              dataKey="limite_inferior"
              stroke="#94A3B8"
              tickLine={false}
              axisLine={false}
              fontSize={11}
              interval={3}
              tickFormatter={(v: number) =>
                v.toFixed(1)
              }
            />

            <YAxis
              stroke="#94A3B8"
              tickLine={false}
              axisLine={false}
              fontSize={11}
              allowDecimals={false}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#0F172A',
                border: '1px solid #334155',
                borderRadius: 12,
                color: '#F8FAFC',
              }}
              labelFormatter={(valor) =>
                `Desde ${Number(valor).toFixed(2)} kWh`
              }
              formatter={(valor) => [
                Number(valor).toLocaleString('es-CO'),
                'Registros',
              ]}
            />

            <Bar
              dataKey="frecuencia"
              fill="#22D3EE"
            />
          </BarChart>
        </ResponsiveContainer>

      </div>

      <p className="mt-3 text-xs text-slate-500">
        Histograma de 16 intervalos de consumo, en kWh.
      </p>
    </section>
  )
}
