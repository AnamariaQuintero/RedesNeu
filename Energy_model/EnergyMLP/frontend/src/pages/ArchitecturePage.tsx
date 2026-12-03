
import { useEffect, useState } from 'react'

import {
  BrainCircuit,
  Database,
  Layers,
  Activity,
  Cpu,
  Info,
} from 'lucide-react'

import NetworkArchitecture from '../components/training/NetworkArchitecture'
import TrainingConfiguration from '../components/training/TrainingConfiguration'

import {
  obtenerArquitectura,
  obtenerMetricas,
  type ArquitecturaMLP,
  type MetricasV2,
} from '../services/api'

export default function ArchitecturePage() {

  const [arquitectura, setArquitectura] =
    useState<ArquitecturaMLP | null>(null)

  const [metricas, setMetricas] =
    useState<MetricasV2 | null>(null)

  const [cargando, setCargando] = useState(true)

  const [error, setError] = useState<string | null>(null)
  const [errorMetricas, setErrorMetricas] =
    useState<string | null>(null)

  // Consultar arquitectura y métricas desde FastAPI
  useEffect(() => {
    const controlador = new AbortController()

    async function cargarInformacion() {

      const resultados = await Promise.allSettled([
        obtenerArquitectura(controlador.signal),
        obtenerMetricas(controlador.signal),
      ])

      if (controlador.signal.aborted) return

      const [respuestaArquitectura, respuestaMetricas] =
        resultados

      if (respuestaArquitectura.status === 'fulfilled') {
        setArquitectura(respuestaArquitectura.value)
      } else {
        setError(
          respuestaArquitectura.reason instanceof Error
            ? respuestaArquitectura.reason.message
            : 'No se pudo consultar la arquitectura'
        )
      }

      if (respuestaMetricas.status === 'fulfilled') {
        setMetricas(respuestaMetricas.value)
      } else {
        setErrorMetricas(
          'No se pudieron consultar las métricas'
        )
      }

      setCargando(false)
    }

    void cargarInformacion()

    return () => controlador.abort()
  }, [])

  if (cargando) {
    return (
      <div className="space-y-6">
        <div className="
          h-36 animate-pulse rounded-2xl
          bg-slate-800/50
        " />

        <div className="
          h-80 animate-pulse rounded-2xl
          bg-slate-800/50
        " />
      </div>
    )
  }

  if (!arquitectura) {
    return (
      <section
        role="alert"
        className="
          rounded-2xl border border-rose-500/20
          bg-rose-500/5 p-6
        "
      >
        <h2 className="font-semibold text-rose-400">
          No se pudo cargar la arquitectura
        </h2>

        <p className="mt-2 text-sm text-slate-300">
          {error ?? 'Modelo no disponible'}
        </p>
      </section>
    )
  }

  return (
    <div className="space-y-6">

      {/* Presentación del módulo */}
      <header className="
        rounded-2xl border border-cyan-500/20
        bg-cyan-500/5 p-6
      ">
        <div className="flex items-center gap-3">

          <BrainCircuit
            size={28}
            className="text-cyan-400"
          />

          <div>
            <h1 className="text-xl font-bold text-white">
              Arquitectura y Entrenamiento
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Configuración y evaluación del modelo
              neuronal {arquitectura.modelo}
            </p>
          </div>

        </div>

        <p className="mt-4 text-sm text-slate-300">
          {arquitectura.objetivo}
        </p>
      </header>

      {/* Indicadores de arquitectura */}
      <section className="
        grid grid-cols-1 gap-5
        sm:grid-cols-2 xl:grid-cols-4
      ">

        {[
          {
            nombre: 'Variables de entrada',
            valor: arquitectura.total_variables,
            icono: Database,
            color: 'text-emerald-400',
          },
          {
            nombre: 'Capas densas',
            valor: arquitectura.total_capas_densas,
            icono: Layers,
            color: 'text-cyan-400',
          },
          {
            nombre: 'Parámetros totales',
            valor: arquitectura.parametros_totales
              .toLocaleString('es-CO'),
            icono: Cpu,
            color: 'text-amber-400',
          },
          {
            nombre: 'Modelo',
            valor: arquitectura.modelo,
            icono: BrainCircuit,
            color: 'text-rose-400',
          },
        ].map((item) => {
          const Icono = item.icono

          return (
            <article
              key={item.nombre}
              className="
                rounded-2xl border border-slate-800
                bg-slate-800/50 p-6
              "
            >
              <div className="
                flex items-start justify-between gap-2
              ">
                <p className="text-sm text-slate-400">
                  {item.nombre}
                </p>

                <Icono
                  size={22}
                  className={item.color}
                />
              </div>

              <p className="
                mt-7 text-3xl font-bold text-white
              ">
                {item.valor}
              </p>
            </article>
          )
        })}
      </section>

      {/* Diagrama de la red */}
      <NetworkArchitecture
        estructura={arquitectura.arquitectura_densa}
      />

      {/* Configuración del entrenamiento V2 */}
      <TrainingConfiguration />

      {/* Detalle de las capas */}
      <section className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">

        <h2 className="text-lg font-semibold text-white">
          Detalle de las capas
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Capas reales y parámetros del modelo Keras
        </p>

        <div className="mt-6 overflow-x-auto">

          <table className="
            w-full min-w-[650px] text-left text-sm
          ">

            <thead className="text-slate-400">
              <tr className="border-b border-slate-700">
                <th className="px-3 py-3">Capa</th>
                <th className="px-3 py-3">Tipo</th>
                <th className="px-3 py-3">Neuronas</th>
                <th className="px-3 py-3">Activación</th>
                <th className="px-3 py-3">Parámetros</th>
                <th className="px-3 py-3">Dropout</th>
              </tr>
            </thead>

            <tbody>
              {arquitectura.capas.map((capa) => (
                <tr
                  key={capa.indice}
                  className="
                    border-b border-slate-800
                    text-slate-300
                  "
                >
                  <td className="px-3 py-4">
                    {capa.nombre}
                  </td>

                  <td className="px-3 py-4">
                    {capa.tipo}
                  </td>

                  <td className="px-3 py-4">
                    {capa.unidades ?? 'No aplica'}
                  </td>

                  <td className="px-3 py-4">
                    {capa.unidades ?? 'No aplica'}
                  </td>

                  <td className="px-3 py-4">
                    {capa.parametros.toLocaleString('es-CO')}
                  </td>

                  <td className="px-3 py-4">
                    {capa.dropout !== null
                        ? `${(capa.dropout * 100).toFixed(0)} %`
                        : 'No aplica'}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      </section>

      {/* Métricas de evaluación */}
      <section className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">

        <div className="mb-6 flex items-center gap-3">
          <Activity
            size={22}
            className="text-emerald-400"
          />

          <div>
            <h2 className="text-lg font-semibold text-white">
              Evaluación del modelo
            </h2>

            <p className="text-sm text-slate-400">
              Métricas sobre el conjunto de prueba
            </p>
          </div>
        </div>

        {metricas ? (
          <>
            <div className="
              grid grid-cols-1 gap-4 md:grid-cols-3
            ">

              <div className="
                rounded-xl bg-slate-900/60 p-5
              ">
                <p className="text-sm text-slate-400">
                  Error absoluto medio (MAE)
                </p>

                <p className="
                  mt-3 text-3xl font-bold
                  text-emerald-400
                ">
                  {metricas.mae_kWh.toFixed(4)}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  kWh
                </p>
              </div>

              <div className="
                rounded-xl bg-slate-900/60 p-5
              ">
                <p className="text-sm text-slate-400">
                  Raíz del error cuadrático (RMSE)
                </p>

                <p className="
                  mt-3 text-3xl font-bold
                  text-cyan-400
                ">
                  {metricas.rmse_kWh.toFixed(4)}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  kWh
                </p>
              </div>

              <div className="
                rounded-xl bg-slate-900/60 p-5
              ">
                <p className="text-sm text-slate-400">
                  Coeficiente de determinación (R²)
                </p>

                <p className="
                  mt-3 text-3xl font-bold
                  text-amber-400
                ">
                  {metricas.r2.toFixed(4)}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {metricas.registros} registros de prueba
                </p>
              </div>

            </div>

            <p className="mt-5 text-xs text-slate-500">
              El MAE y el RMSE miden errores
              de predicción. R² indica qué proporción
              de la variabilidad explica el modelo,
              no un porcentaje de exactitud.
            </p>
          </>
        ) : (
          <p className="text-sm text-amber-400">
            {errorMetricas ?? 'Métricas no disponibles'}
          </p>
        )}
      </section>

      {/* Variables utilizadas */}
      <section className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">

        <h2 className="text-lg font-semibold text-white">
          Variables de entrada
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Características utilizadas por la MLP V2
        </p>

        <div className="
          mt-6 grid grid-cols-1 gap-3
          sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
        ">

          {arquitectura.variables_entrada.map(
            (variable, indice) => (
              <div
                key={variable}
                className="
                  flex items-center gap-3 rounded-xl
                  border border-slate-700/70
                  bg-slate-900/50 p-3
                "
              >
                <span className="
                  flex h-7 w-7 shrink-0 items-center
                  justify-center rounded-lg
                  bg-emerald-500/10
                  text-xs font-bold text-emerald-400
                ">
                  {indice + 1}
                </span>

                <span className="
                  break-all text-xs text-slate-300
                ">
                  {variable}
                </span>
              </div>
            )
          )}

        </div>
      </section>

      {/* Resumen metodológico */}
      <section className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">

        <div className="flex items-center gap-3">
          <Info
            size={22}
            className="text-cyan-400"
          />

          <h2 className="text-lg font-semibold text-white">
            Proceso de entrenamiento
          </h2>
        </div>

        <div className="
          mt-5 grid grid-cols-1 gap-4 md:grid-cols-2
        ">

          {[
            {
              titulo: 'Preparación de datos',
              texto: 'Limpieza, agregación horaria y generación de variables históricas y temporales.',
            },
            {
              titulo: 'Normalización',
              texto: `Transformación de las entradas mediante ${arquitectura.normalizador}.`,
            },
            {
              titulo: 'Entrenamiento',
              texto: 'Optimización de los pesos con datos de entrenamiento y seguimiento mediante validación.',
            },
            {
              titulo: 'Evaluación',
              texto: 'Comparación de las predicciones con el consumo observado en el conjunto de prueba.',
            },
          ].map((paso, indice) => (
            <div
              key={paso.titulo}
              className="
                rounded-xl bg-slate-900/50 p-5
              "
            >
              <p className="
                text-sm font-semibold text-emerald-400
              ">
                {indice + 1}. {paso.titulo}
              </p>

              <p className="
                mt-3 text-sm leading-6 text-slate-400
              ">
                {paso.texto}
              </p>
            </div>
          ))}

        </div>

        <p className="mt-5 text-xs text-slate-500">
          Las curvas de entrenamiento y validación
          requieren el historial original de Colab.
          No se reconstruyen a partir de los pesos
          del modelo cargado.
        </p>

      </section>

    </div>
  )
}
