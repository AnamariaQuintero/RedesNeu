
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import type { EDADia } from '../../services/api'

interface Props {
  data: EDADia[]
}

export default function WeekdayConsumptionChart({
  data
}: Props) {

  return (
    <section className="
      min-w-0 rounded-2xl border border-slate-800
      bg-slate-800/50 p-6
    ">
      <h2 className="text-lg font-semibold text-white">
        Consumo por día de la semana
      </h2>

      <p className="mt-1 text-sm text-slate-400">
        Promedio horario de lunes a domingo
      </p>

      <div className="mt-8 h-72 w-full">

        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid
              stroke="#334155"
              strokeDasharray="3 4"
              vertical={false}
            />

            <XAxis
              dataKey="dia"
              stroke="#94A3B8"
              tickLine={false}
              axisLine={false}
              fontSize={11}
              tickFormatter={(dia: string) =>
                dia.slice(0, 3)
              }
            />

            <YAxis
              stroke="#94A3B8"
              tickLine={false}
              axisLine={false}
              fontSize={11}
              width={45}
              tickFormatter={(v: number) =>
                v.toFixed(1)
              }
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
              fill="#F59E0B"
              radius={[5, 5, 0, 0]}
              maxBarSize={55}
            />
          </BarChart>
        </ResponsiveContainer>

      </div>
    </section>
  )
}
