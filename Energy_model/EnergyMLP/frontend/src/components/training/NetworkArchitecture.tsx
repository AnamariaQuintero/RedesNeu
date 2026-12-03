
import { Fragment } from 'react'
import { ArrowRight, BrainCircuit } from 'lucide-react'

interface Props {
  estructura: number[]
}

export default function NetworkArchitecture({
  estructura
}: Props) {

  return (
    <section className="
      rounded-2xl border border-slate-800
      bg-slate-800/50 p-6
    ">

      <div className="mb-8 flex items-center gap-3">
        <div className="
          rounded-xl bg-cyan-500/10 p-3
          text-cyan-400
        ">
          <BrainCircuit size={24} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            Arquitectura de la red neuronal
          </h2>

          <p className="text-sm text-slate-400">
            Estructura real obtenida desde TensorFlow
          </p>
        </div>
      </div>

      <div className="overflow-x-auto pb-3">
        <div className="
          flex min-w-max items-center
          justify-center gap-3
        ">

          {estructura.map((neuronas, indice) => {

            const esEntrada = indice === 0
            const esSalida = indice === estructura.length - 1

            const titulo = esEntrada
              ? 'Entrada'
              : esSalida
                ? 'Salida'
                : `Oculta ${indice}`

            const color = esEntrada
              ? 'border-cyan-500/40 bg-cyan-500/10'
              : esSalida
                ? 'border-amber-500/40 bg-amber-500/10'
                : 'border-emerald-500/40 bg-emerald-500/10'

            const texto = esEntrada
              ? 'text-cyan-400'
              : esSalida
                ? 'text-amber-400'
                : 'text-emerald-400'

            return (
              <Fragment key={indice}>

                {indice > 0 && (
                  <ArrowRight
                    size={20}
                    className="shrink-0 text-slate-500"
                  />
                )}

                <div className={`
                  flex w-32 flex-col items-center
                  rounded-2xl border p-5
                  ${color}
                `}>

                  <span className="
                    text-xs font-medium text-slate-300
                  ">
                    {titulo}
                  </span>

                  <span className={`
                    mt-4 text-4xl font-bold ${texto}
                  `}>
                    {neuronas}
                  </span>

                  <span className="
                    mt-3 text-xs text-slate-400
                  ">
                    {esEntrada
                      ? 'Variables'
                      : esSalida
                        ? 'Predicción'
                        : 'Neuronas'}
                  </span>

                </div>

              </Fragment>
            )
          })}

        </div>
      </div>

      <div className="
        mt-6 rounded-xl border border-slate-700
        bg-slate-900/50 p-4
      ">
        <p className="text-sm text-slate-300">
          La información pasa desde las variables
          de entrada hasta una única salida que
          representa el consumo eléctrico estimado
          de la siguiente hora, expresado en kWh.
        </p>
      </div>

    </section>
  )
}
