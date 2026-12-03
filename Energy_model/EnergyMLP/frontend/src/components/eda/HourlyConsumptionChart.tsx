
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import type { EDAHora } from '../../services/api'

interface Props {
  data: EDAHora[]
}

export default function HourlyConsumptionChart({
  data
}: Props) {

  return (
    <section className="
      min-w-0 rounded-2xl border border-slate-800
      bg-slate-800/50 p-6
    ">
      <h2 className="text-lg font-semibold text-white">
        Consumo promedio por hora
      </h2>

      <p className="mt-1 text-sm text-slate-400">
        Comportamiento energético a lo largo del día
      </p>

      <div className="mt-8 h-80 w-full">

        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid
              stroke="#334155"
              strokeDasharray="3 4"
              vertical={false}
            />

            <XAxis
              dataKey="hora"
              stroke="#94A3B8"
              tickLine={false}
              axisLine={false}
              interval={3}
              fontSize={12}
            />

            <YAxis
              stroke="#94A3B8"
              tickLine={false}
              axisLine={false}
              fontSize={12}
              width={45}
              tickFormatter={(v: number) => v.toFixed(1)}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#0F172A',
                border: '1px solid #334155',
                borderRadius: 12,
                color: '#F8FAFC',
              }}
              formatter={(valor) => [
                `${Number(valor).toFixed(3)} kWh`,
                'Consumo promedio',
              ]}
            />

            <Bar
              dataKey="promedio_kWh"
              fill="#10B981"
              radius={[5, 5, 0, 0]}
              maxBarSize={35}
            />
          </BarChart>
        </ResponsiveContainer>

      </div>
    </section>
  )
}
