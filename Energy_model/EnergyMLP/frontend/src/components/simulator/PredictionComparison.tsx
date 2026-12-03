
import {
  BrainCircuit,
  ArrowRightLeft,
  Clock3,
} from 'lucide-react'

import type {
  ResultadoSimulacion
} from '../../services/api'

interface Props {
  resultado: ResultadoSimulacion | null
}

export default function PredictionComparison({
  resultado
}: Props) {

  if (!resultado) {
    return (
      <section className="
        flex min-h-72 flex-col items-center
        justify-center rounded-2xl
        border border-dashed border-slate-700
        bg-slate-800/30 p-8 text-center
      ">
        <BrainCircuit
          size={44}
          className="mb-4 text-slate-500"
        />

        <h3 className="text-lg font-semibold text-white">
          Esperando simulación
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Ajusta las condiciones y ejecuta
          una predicción con la MLP V2.
        </p>
      </section>
    )
  }

  const diferencia = resultado.diferencia_kWh

  const colorDiferencia =
    diferencia > 0
      ? 'text-rose-400'
      : diferencia < 0
        ? 'text-emerald-400'
        : 'text-slate-300'

  return (
    <section className="space-y-5">

      <div className="grid gap-4 sm:grid-cols-2">

        {/* Predicción original */}
        <div className="
          rounded-2xl border border-slate-700
          bg-slate-800/50 p-6
        ">
          <p className="text-sm text-slate-400">
            Predicción original
          </p>

          <h3 className="
            mt-5 text-3xl font-bold text-white
          ">
            {resultado.prediccion_original_kWh.toFixed(3)}
            <span className="ml-2 text-sm text-slate-400">
              kWh
            </span>
          </h3>

          <p className="mt-3 text-xs text-slate-500">
            Condiciones históricas originales
          </p>
        </div>

        {/* Predicción modificada */}
        <div className="
          rounded-2xl border border-amber-500/20
          bg-amber-500/5 p-6
        ">
          <p className="text-sm text-slate-400">
            Predicción del escenario
          </p>

          <h3 className="
            mt-5 text-3xl font-bold text-amber-400
          ">
            {resultado.prediccion_escenario_kWh.toFixed(3)}
            <span className="ml-2 text-sm text-slate-400">
              kWh
            </span>
          </h3>

          <p className="mt-3 text-xs text-slate-500">
            Condiciones modificadas
          </p>
        </div>
      </div>

      {/* Diferencia entre predicciones */}
      <div className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">
        <div className="flex items-center gap-2">
          <ArrowRightLeft
            size={20}
            className="text-cyan-400"
          />

          <h3 className="font-semibold text-white">
            Diferencia entre escenarios
          </h3>
        </div>

        <p className={`
          mt-5 text-3xl font-bold
          ${colorDiferencia}
        `}>
          {diferencia > 0 ? '+' : ''}
          {diferencia.toFixed(3)} kWh
        </p>

        <p className="mt-3 text-sm text-slate-400">
          {diferencia > 0
            ? 'El escenario modificado produce una predicción mayor.'
            : diferencia < 0
              ? 'El escenario modificado produce una predicción menor.'
              : 'Ambos escenarios producen la misma predicción.'}
        </p>

        <div className="
          mt-5 flex items-center gap-2
          border-t border-slate-700 pt-4
        ">
          <Clock3 size={16} className="text-slate-400"/>

          <span className="text-xs text-slate-400">
            Inferencia: {resultado.tiempo_inferencia_ms.toFixed(2)} ms
          </span>
        </div>
      </div>

    </section>
  )
}
