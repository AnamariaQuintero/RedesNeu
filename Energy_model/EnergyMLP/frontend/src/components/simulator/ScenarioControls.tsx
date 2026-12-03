
import {
  Thermometer,
  Droplets,
  RotateCcw,
  Play,
  SlidersHorizontal,
} from 'lucide-react'

interface ScenarioControlsProps {
  temperatura: number
  humedad: number

  temperaturaOriginal: number
  humedadOriginal: number

  onTemperaturaChange: (valor: number) => void
  onHumedadChange: (valor: number) => void

  onSimular: () => void
  onRestablecer: () => void

  simulando: boolean
}

export default function ScenarioControls({
  temperatura,
  humedad,
  temperaturaOriginal,
  humedadOriginal,
  onTemperaturaChange,
  onHumedadChange,
  onSimular,
  onRestablecer,
  simulando,
}: ScenarioControlsProps) {

  const temperaturaMin = Math.max(
    -100, Math.floor(temperaturaOriginal - 10)
  )

  const temperaturaMax = Math.min(
    150, Math.ceil(temperaturaOriginal + 10)
  )

  return (
    <section className="
      rounded-2xl border border-slate-800
      bg-slate-800/50 p-6
    ">

      {/* Encabezado */}
      <div className="mb-8 flex items-center gap-3">
        <div className="
          rounded-xl bg-emerald-500/10 p-3
          text-emerald-400
        ">
          <SlidersHorizontal size={22} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            Configuración del escenario
          </h2>

          <p className="text-sm text-slate-400">
            Modifica las condiciones de entrada
          </p>
        </div>
      </div>

      <div className="space-y-10">

        {/* Temperatura */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Thermometer
                size={19}
                className="text-amber-400"
              />
              <label
                htmlFor="temperatura"
                className="text-sm font-medium text-slate-300"
              >
                Temperatura
              </label>
            </div>

            <span className="text-xl font-bold text-white">
              {temperatura.toFixed(1)}
            </span>
          </div>

          <input
            id="temperatura"
            type="range"
            min={temperaturaMin}
            max={temperaturaMax}
            step="0.1"
            value={temperatura}
            disabled={simulando}
            onChange={(e) =>
              onTemperaturaChange(Number(e.target.value))
            }
            className="w-full cursor-pointer accent-amber-400"
          />

          <div className="
            mt-3 flex justify-between text-xs
            text-slate-500
          ">
            <span>{temperaturaMin}</span>
            <span>
              Original: {temperaturaOriginal.toFixed(1)}
            </span>
            <span>{temperaturaMax}</span>
          </div>

          <p className="mt-2 text-xs text-slate-500">
            Unidad original del dataset
          </p>
        </div>

        {/* Humedad */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets
                size={19}
                className="text-cyan-400"
              />

              <label
                htmlFor="humedad"
                className="text-sm font-medium text-slate-300"
              >
                Humedad relativa
              </label>
            </div>

            <span className="text-xl font-bold text-white">
              {humedad.toFixed(0)} %
            </span>
          </div>

          <input
            id="humedad"
            type="range"
            min="0"
            max="100"
            step="1"
            value={humedad}
            disabled={simulando}
            onChange={(e) =>
              onHumedadChange(Number(e.target.value))
            }
            className="w-full cursor-pointer accent-cyan-400"
          />

          <div className="
            mt-3 flex justify-between text-xs
            text-slate-500
          ">
            <span>0 %</span>
            <span>
              Original: {humedadOriginal.toFixed(0)} %
            </span>
            <span>100 %</span>
          </div>
        </div>

      </div>

      {/* Botones */}
      <div className="
        mt-10 flex flex-col gap-3 sm:flex-row
      ">

        <button
          type="button"
          onClick={onSimular}
          disabled={simulando}
          className="
            flex flex-1 items-center justify-center
            gap-2 rounded-xl bg-emerald-500
            px-5 py-3 font-semibold text-slate-950
            transition-colors hover:bg-emerald-400
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <Play size={18} />

          {simulando
            ? 'Calculando...'
            : 'Ejecutar simulación'}
        </button>

        <button
          type="button"
          onClick={onRestablecer}
          disabled={simulando}
          className="
            flex items-center justify-center gap-2
            rounded-xl border border-slate-700
            bg-slate-800 px-5 py-3
            text-slate-300 hover:bg-slate-700
            disabled:opacity-50
          "
        >
          <RotateCcw size={18} />
          Restablecer
        </button>

      </div>
    </section>
  )
}
