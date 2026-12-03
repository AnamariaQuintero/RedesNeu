
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

import { BrainCircuit } from 'lucide-react'

import type {
  EpocaEntrenamiento
} from '../../services/api'


interface Props {
  data: EpocaEntrenamiento[]
  loading?: boolean
}


export default function TrainingCurvesChart({
  data,
  loading = false
}: Props) {

  // Identificar la época con menor pérdida de validación
  const mejorEpoca = data.length > 0
    ? data.reduce((mejor, actual) =>
        actual.val_loss < mejor.val_loss
          ? actual
          : mejor
      )
    : null

  return (
    <section className="
      min-w-0 rounded-2xl
      border border-slate-800
      bg-slate-800/50 p-6
    ">

      {/* Encabezado */}
      <div className="flex items-start gap-3">

        <div className="
          rounded-xl bg-purple-500/10
          p-3 text-purple-400
        ">
          <BrainCircuit size={23} />
        </div>

        <div>
          <h2 className="
            text-lg font-semibold text-white
          ">
            Curvas de aprendizaje MLP V2
          </h2>

          <p className="
            mt-1 text-sm text-slate-400
          ">
            Evolución de la pérdida durante
            el entrenamiento y la validación
          </p>
        </div>

      </div>

      {/* Información del entrenamiento */}
      <div className="
        mt-6 flex flex-wrap gap-3
      ">

        <div className="
          rounded-lg bg-slate-900/60 px-4 py-3
        ">
          <p className="text-xs text-slate-400">
            Épocas ejecutadas
          </p>

          <p className="mt-1 text-lg font-bold text-white">
            {data.length}
          </p>
        </div>

        <div className="
          rounded-lg bg-slate-900/60 px-4 py-3
        ">
          <p className="text-xs text-slate-400">
            Mejor época de validación
          </p>

          <p className="
            mt-1 text-lg font-bold text-amber-400
          ">
            {mejorEpoca?.epoca ?? '—'}
          </p>
        </div>

        <div className="
          rounded-lg bg-slate-900/60 px-4 py-3
        ">
          <p className="text-xs text-slate-400">
            Mínima val_loss
          </p>

          <p className="
            mt-1 text-lg font-bold text-emerald-400
          ">
            {mejorEpoca
              ? mejorEpoca.val_loss.toFixed(5)
              : '—'}
          </p>
        </div>

      </div>

      {/* Gráfica */}
      {loading ? (

        <div className="
          mt-6 h-80 animate-pulse
          rounded-xl bg-slate-900/50
        " />

      ) : data.length === 0 ? (

        <div className="
          mt-6 flex h-80 items-center
          justify-center rounded-xl
          border border-dashed border-slate-700
          text-sm text-slate-400
        ">
          Sin datos de entrenamiento disponibles
        </div>

      ) : (

        <div className="mt-8 h-80 w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 15,
                left: 0,
                bottom: 10
              }}
            >

              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 4"
                vertical={false}
              />

              <XAxis
                dataKey="epoca"
                stroke="#94A3B8"
                tickLine={false}
                axisLine={false}
                fontSize={12}
                label={{
                  value: 'Época',
                  position: 'insideBottom',
                  offset: -8,
                  fill: '#94A3B8'
                }}
              />

              <YAxis
                stroke="#94A3B8"
                tickLine={false}
                axisLine={false}
                fontSize={12}
                width={55}
                tickFormatter={(valor: number) =>
                  valor.toFixed(3)
                }
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  border: '1px solid #334155',
                  borderRadius: 12,
                  color: '#F8FAFC'
                }}
                labelFormatter={(valor) =>
                  `Época ${valor}`
                }
                formatter={(valor) =>
                  Number(valor).toFixed(5)
                }
              />

              <Legend
                verticalAlign="top"
                height={40}
              />

              {/* Pérdida de entrenamiento */}
              <Line
                type="monotone"
                dataKey="loss"
                name="Entrenamiento (loss)"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />

              {/* Pérdida de validación */}
              <Line
                type="monotone"
                dataKey="val_loss"
                name="Validación (val_loss)"
                stroke="#F59E0B"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />

            </LineChart>
          </ResponsiveContainer>

        </div>
      )}

      {/* Información adicional */}
      <div className="
        mt-6 border-t border-slate-700/50
        pt-4
      ">
        <p className="text-xs leading-5 text-slate-500">
          Las curvas representan los valores reales
          registrados durante el entrenamiento de
          la MLP V2 en Google Colab. Una diferencia
          creciente entre entrenamiento y validación
          puede indicar sobreajuste.
        </p>
      </div>

    </section>
  )
}
