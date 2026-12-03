
import { Zap, TrendingUp, TrendingDown } from 'lucide-react'

interface Props {
  variacion: number
  onChange: (valor: number) => void
  disabled?: boolean
}

export default function HistoricalConsumptionControl({
  variacion,
  onChange,
  disabled = false,
}: Props) {

  const factor = 1 + variacion / 100

  const color =
    variacion > 0
      ? 'text-amber-400'
      : variacion < 0
        ? 'text-emerald-400'
        : 'text-slate-300'

  return (
    <section className="
      rounded-2xl border border-slate-800
      bg-slate-800/50 p-6
    ">

      <div className="mb-6 flex items-center gap-3">
        <div className="
          rounded-xl bg-amber-500/10 p-3
          text-amber-400
        ">
          <Zap size={22} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            Consumo histórico
          </h2>

          <p className="text-sm text-slate-400">
            Ajusta el historial energético del escenario
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label
          htmlFor="variacion-consumo"
          className="text-sm font-medium text-slate-300"
        >
          Variación del consumo
        </label>

        <div className={`flex items-center gap-2 ${color}`}>
          {variacion > 0 && <TrendingUp size={19} />}
          {variacion < 0 && <TrendingDown size={19} />}

          <span className="text-2xl font-bold">
            {variacion > 0 ? '+' : ''}
            {variacion} %
          </span>
        </div>
      </div>

      <input
        id="variacion-consumo"
        type="range"
        min={-30}
        max={30}
        step={5}
        value={variacion}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="
          mt-5 w-full cursor-pointer
          accent-amber-400 disabled:opacity-50
        "
      />

      <div className="
        mt-2 flex justify-between
        text-xs text-slate-500
      ">
        <span>−30 %</span>
        <span>0 %</span>
        <span>+30 %</span>
      </div>

      <div className="
        mt-6 flex items-center justify-between
        rounded-xl bg-slate-900/60 p-4
      ">
        <span className="text-sm text-slate-400">
          Factor aplicado
        </span>

        <span className="font-semibold text-white">
          {factor.toFixed(2)}x
        </span>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Se modifica proporcionalmente el consumo
        histórico y sus estadísticas derivadas.
        Las predicciones son hipotéticas.
      </p>

    </section>
  )
}
