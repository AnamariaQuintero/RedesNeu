
import { Database, ArrowRight } from 'lucide-react'

interface RecordSelectorProps {
  selected: number
  active: number
  total: number
  busy: boolean
  onChange: (registro: number) => void
  onApply: () => void
}

export default function RecordSelector({
  selected,
  active,
  total,
  busy,
  onChange,
  onApply,
}: RecordSelectorProps) {

  const maximo = Math.max(0, total - 1)
  const pendiente = selected !== active

  function actualizar(valor: number) {
    if (!Number.isFinite(valor)) return

    const limitado = Math.min(
      maximo,
      Math.max(0, Math.round(valor))
    )

    onChange(limitado)
  }

  return (
    <section className="
      rounded-2xl border border-slate-800
      bg-slate-800/50 p-6
    ">

      {/* Encabezado */}
      <div className="mb-6 flex items-center gap-3">
        <div className="
          rounded-xl bg-emerald-500/10 p-3
          text-emerald-400
        ">
          <Database size={22} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            Selección de registro histórico
          </h2>

          <p className="text-sm text-slate-400">
            {total} registros disponibles del conjunto de prueba
          </p>
        </div>
      </div>

      {/* Controles de selección */}
      <div className="flex flex-col gap-5 md:flex-row md:items-center">

        <div className="min-w-0 flex-1">

          <div className="mb-3 flex items-center justify-between">
            <label
              htmlFor="registro-historico"
              className="text-sm text-slate-300"
            >
              Registro seleccionado
            </label>

            <span className="font-semibold text-emerald-400">
              #{selected}
            </span>
          </div>

          <input
            id="registro-historico"
            type="range"
            min={0}
            max={maximo}
            step={1}
            value={selected}
            disabled={busy || maximo === 0}
            onChange={(e) =>
              actualizar(Number(e.target.value))
            }
            className="w-full cursor-pointer accent-emerald-400"
          />

          <div className="mt-2 flex justify-between text-xs text-slate-500">
            <span>0</span>
            <span>{maximo}</span>
          </div>

        </div>

        {/* Entrada numérica */}
        <div className="w-full md:w-32">
          <label
            htmlFor="numero-registro"
            className="mb-2 block text-xs text-slate-400"
          >
            Número de registro
          </label>

          <input
            id="numero-registro"
            type="number"
            min={0}
            max={maximo}
            value={selected}
            disabled={busy}
            onChange={(e) =>
              actualizar(Number(e.target.value))
            }
            className="
              w-full rounded-xl border border-slate-700
              bg-slate-900 px-3 py-3 text-white
              outline-none focus:border-emerald-500
            "
          />
        </div>

      </div>

      {/* Información y botón */}
      <div className="
        mt-6 flex flex-col gap-4
        border-t border-slate-700/50 pt-5
        sm:flex-row sm:items-center sm:justify-between
      ">

        <div>
          <p className="text-sm text-slate-400">
            Registro activo:
            <span className="ml-2 font-semibold text-white">
              #{active}
            </span>
          </p>

          {pendiente && (
            <p className="mt-1 text-xs text-amber-400">
              Hay un registro nuevo pendiente de cargar.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onApply}
          disabled={busy || !pendiente}
          className="
            flex items-center justify-center gap-2
            rounded-xl bg-emerald-500
            px-5 py-3 font-semibold text-slate-950
            transition-colors hover:bg-emerald-400
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          {busy ? 'Procesando...' : 'Cargar registro'}
          <ArrowRight size={18} />
        </button>

      </div>

    </section>
  )
}
