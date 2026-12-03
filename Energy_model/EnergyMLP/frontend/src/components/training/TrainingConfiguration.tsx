
import {
  Settings2,
  Database,
  Gauge,
  ShieldCheck,
  BrainCircuit,
  Clock3,
} from 'lucide-react'

export default function TrainingConfiguration() {

  const configuraciones = [
    {
      titulo: 'Optimizador',
      valor: 'Adam',
      detalle: 'Learning rate inicial: 0.0005',
      icono: Gauge,
      color: 'text-emerald-400',
    },
    {
      titulo: 'Función de pérdida',
      valor: 'Huber Loss',
      detalle: 'Combina propiedades de MAE y MSE',
      icono: BrainCircuit,
      color: 'text-cyan-400',
    },
    {
      titulo: 'Regularización',
      valor: 'L2',
      detalle: 'Coeficiente: 0.00001',
      icono: ShieldCheck,
      color: 'text-amber-400',
    },
    {
      titulo: 'Dropout',
      valor: '10 %',
      detalle: 'Aplicado después de las dos primeras capas ocultas',
      icono: Settings2,
      color: 'text-rose-400',
    },
    {
      titulo: 'EarlyStopping',
      valor: 'Activado',
      detalle: 'Detención según el desempeño de validación',
      icono: Clock3,
      color: 'text-purple-400',
    },
    {
      titulo: 'ReduceLROnPlateau',
      valor: 'Activado',
      detalle: 'Reduce la tasa de aprendizaje ante un estancamiento',
      icono: Gauge,
      color: 'text-sky-400',
    },
  ]

  const divisiones = [
    {
      nombre: 'Entrenamiento',
      cantidad: 5716,
      color: 'bg-emerald-500',
      texto: 'text-emerald-400',
    },
    {
      nombre: 'Validación',
      cantidad: 1256,
      color: 'bg-cyan-500',
      texto: 'text-cyan-400',
    },
    {
      nombre: 'Prueba',
      cantidad: 1256,
      color: 'bg-amber-500',
      texto: 'text-amber-400',
    },
  ]

  const total = divisiones.reduce(
    (suma, item) => suma + item.cantidad,
    0
  )

  return (
    <section className="space-y-6">

      {/* Configuración del entrenamiento */}
      <div className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">

        <div className="mb-6 flex items-center gap-3">
          <div className="
            rounded-xl bg-emerald-500/10 p-3
            text-emerald-400
          ">
            <Settings2 size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Configuración del entrenamiento
            </h2>

            <p className="text-sm text-slate-400">
              Hiperparámetros documentados de la MLP V2
            </p>
          </div>
        </div>

        <div className="
          grid grid-cols-1 gap-4
          sm:grid-cols-2 xl:grid-cols-3
        ">

          {configuraciones.map((config) => {
            const Icono = config.icono

            return (
              <article
                key={config.titulo}
                className="
                  rounded-xl border border-slate-700/60
                  bg-slate-900/50 p-5
                "
              >
                <div className="
                  flex items-center justify-between
                ">
                  <p className="text-sm text-slate-400">
                    {config.titulo}
                  </p>

                  <Icono
                    size={20}
                    className={config.color}
                  />
                </div>

                <p className="
                  mt-4 text-xl font-bold text-white
                ">
                  {config.valor}
                </p>

                <p className="
                  mt-2 text-xs leading-5 text-slate-500
                ">
                  {config.detalle}
                </p>
              </article>
            )
          })}

        </div>
      </div>

      {/* División del dataset */}
      <div className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">

        <div className="mb-6 flex items-center gap-3">
          <Database
            size={23}
            className="text-cyan-400"
          />

          <div>
            <h2 className="text-lg font-semibold text-white">
              División del conjunto de datos
            </h2>

            <p className="text-sm text-slate-400">
              Separación utilizada para entrenar y evaluar
              la MLP V2
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">

          {divisiones.map((division) => (
            <article
              key={division.nombre}
              className="
                rounded-xl bg-slate-900/50 p-5
              "
            >
              <p className="text-sm text-slate-400">
                {division.nombre}
              </p>

              <p className={`
                mt-3 text-3xl font-bold
                ${division.texto}
              `}>
                {division.cantidad.toLocaleString('es-CO')}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {(
                  division.cantidad / total * 100
                ).toFixed(1)} % del conjunto
              </p>
            </article>
          ))}

        </div>

        {/* Barra de distribución proporcional */}
        <div className="
          mt-6 flex h-4 w-full overflow-hidden
          rounded-full bg-slate-700
        ">
          {divisiones.map((division) => (
            <div
              key={division.nombre}
              className={division.color}
              style={{
                width: `${
                  division.cantidad / total * 100
                }%`,
              }}
            />
          ))}
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Total: {total.toLocaleString('es-CO')} registros.
          La división se realizó respetando el
          orden temporal para evaluar datos posteriores.
        </p>
      </div>

    </section>
  )
}
