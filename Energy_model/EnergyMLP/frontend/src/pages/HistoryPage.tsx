import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react'

import {
  History,
  Database,
  Clock3,
  CalendarClock,
  RefreshCw,
  Search,
  ChevronDown,
  ChevronUp,
  Activity,
} from 'lucide-react'

import {
  obtenerHistorial,
  type SimulacionHistorial,
} from '../services/api'


// Formatear fechas utilizando la zona horaria del navegador
function formatearFecha(valor: string): string {
  const fecha = new Date(valor)

  if (Number.isNaN(fecha.getTime())) {
    return valor
  }

  return fecha.toLocaleString('es-CO', {
    dateStyle: 'short',
    timeStyle: 'short'
  })
}


export default function HistoryPage() {

  const [registros, setRegistros] =
    useState<SimulacionHistorial[]>([])

  const [cargando, setCargando] = useState(true)

  const [error, setError] =
    useState<string | null>(null)

  const [busqueda, setBusqueda] = useState('')

  const [detalleAbierto, setDetalleAbierto] =
    useState<number | null>(null)


  // Consultar las últimas 50 simulaciones
  const cargarHistorial = useCallback(
    async (signal?: AbortSignal) => {

      try {
        setCargando(true)
        setError(null)

        const respuesta = await obtenerHistorial(
          50,
          signal
        )

        if (!signal?.aborted) {
          setRegistros(respuesta.datos)
        }

      } catch (err) {
        if (!signal?.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudo obtener el historial'
          )
        }

      } finally {
        if (!signal?.aborted) {
          setCargando(false)
        }
      }
    },
    []
  )


  useEffect(() => {
    const controlador = new AbortController()

    void cargarHistorial(controlador.signal)

    return () => controlador.abort()
  }, [cargarHistorial])


  // Filtrar por número de registro o ID
  const filtrados = useMemo(() => {

    const texto = busqueda.trim()

    if (!texto) {
      return registros
    }

    return registros.filter((item) =>
      String(item.registro).includes(texto) ||
      String(item.id).includes(texto)
    )

  }, [registros, busqueda])


  // Estadísticas de las simulaciones consultadas
  const tiempoPromedio = registros.length > 0
    ? registros.reduce(
        (suma, item) =>
          suma + item.tiempo_inferencia_ms,
        0
      ) / registros.length
    : null

  const ultimaSimulacion = registros[0] ?? null


  return (
    <div className="space-y-6">

      {/* Encabezado */}
      <header className="
        rounded-2xl border border-emerald-500/20
        bg-emerald-500/5 p-6
      ">

        <div className="
          flex flex-col gap-4
          sm:flex-row sm:items-center
          sm:justify-between
        ">

          <div className="flex items-center gap-3">

            <div className="
              rounded-xl bg-emerald-500/10 p-3
              text-emerald-400
            ">
              <History size={25} />
            </div>

            <div>
              <h1 className="
                text-xl font-bold text-white
              ">
                Historial y Logs
              </h1>

              <p className="
                mt-1 text-sm text-slate-400
              ">
                Simulaciones registradas
                de la red neuronal MLP V2
              </p>
            </div>

          </div>

          <button
            type="button"
            disabled={cargando}
            onClick={() => {
              void cargarHistorial()
            }}
            className="
              flex items-center justify-center
              gap-2 rounded-xl border
              border-slate-700 bg-slate-800
              px-5 py-3 text-sm font-medium
              text-slate-200 transition-colors
              hover:bg-slate-700
              disabled:opacity-50
            "
          >
            <RefreshCw
              size={17}
              className={
                cargando ? 'animate-spin' : ''
              }
            />

            Actualizar historial
          </button>

        </div>
      </header>


      {/* Indicadores del historial */}
      <section className="
        grid grid-cols-1 gap-5
        sm:grid-cols-3
      ">

        <article className="
          rounded-2xl border border-slate-800
          bg-slate-800/50 p-6
        ">
          <div className="
            flex items-center justify-between
          ">
            <p className="text-sm text-slate-400">
              Simulaciones consultadas
            </p>

            <Database
              className="text-emerald-400"
              size={22}
            />
          </div>

          <p className="
            mt-6 text-3xl font-bold text-white
          ">
            {registros.length}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Últimos 50 registros como máximo
          </p>
        </article>


        <article className="
          rounded-2xl border border-slate-800
          bg-slate-800/50 p-6
        ">
          <div className="
            flex items-center justify-between
          ">
            <p className="text-sm text-slate-400">
              Tiempo medio de inferencia
            </p>

            <Clock3
              className="text-cyan-400"
              size={22}
            />
          </div>

          <p className="
            mt-6 text-3xl font-bold text-white
          ">
            {tiempoPromedio !== null
              ? tiempoPromedio.toFixed(2)
              : '—'}

            <span className="
              ml-2 text-sm text-slate-400
            ">
              ms
            </span>
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Promedio de registros consultados
          </p>
        </article>


        <article className="
          rounded-2xl border border-slate-800
          bg-slate-800/50 p-6
        ">
          <div className="
            flex items-center justify-between
          ">
            <p className="text-sm text-slate-400">
              Última ejecución
            </p>

            <CalendarClock
              className="text-amber-400"
              size={22}
            />
          </div>

          <p className="
            mt-6 text-lg font-bold text-white
          ">
            {ultimaSimulacion
              ? formatearFecha(
                  ultimaSimulacion.fecha_ejecucion_utc
                )
              : 'Sin registros'}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Fecha real de ejecución
          </p>
        </article>

      </section>


      {/* Tabla */}
      <section className="
        overflow-hidden rounded-2xl
        border border-slate-800
        bg-slate-800/50
      ">

        <div className="
          flex flex-col gap-4 p-6
          md:flex-row md:items-center
          md:justify-between
        ">

          <div>
            <div className="flex items-center gap-2">
              <Activity
                size={21}
                className="text-emerald-400"
              />

              <h2 className="
                text-lg font-semibold text-white
              ">
                Simulaciones recientes
              </h2>
            </div>

            <p className="
              mt-2 text-sm text-slate-400
            ">
              Predicciones originales y modificadas
            </p>
          </div>


          {/* Buscador */}
          <div className="
            flex items-center gap-2
            rounded-xl border border-slate-700
            bg-slate-900 px-3
          ">
            <Search
              size={17}
              className="text-slate-500"
            />

            <input
              type="text"
              placeholder="Buscar ID o registro..."
              value={busqueda}
              onChange={(e) =>
                setBusqueda(e.target.value)
              }
              className="
                w-full bg-transparent py-3
                text-sm text-white outline-none
                placeholder:text-slate-500
                md:w-52
              "
            />
          </div>

        </div>


        {/* Estado de error */}
        {error && (
          <div
            role="alert"
            className="
              mx-6 mb-5 rounded-xl
              border border-rose-500/20
              bg-rose-500/5 p-4
              text-sm text-rose-400
            "
          >
            {error}
          </div>
        )}


        {/* Tabla desplazable */}
        <div className="overflow-x-auto">

          <table className="
            w-full min-w-[1000px]
            text-left text-sm
          ">

            <thead className="
              bg-slate-900/40
              text-slate-400
            ">
              <tr>
                <th className="px-5 py-4">ID</th>
                <th className="px-5 py-4">Ejecución</th>
                <th className="px-5 py-4">Registro</th>
                <th className="px-5 py-4">Original</th>
                <th className="px-5 py-4">Escenario</th>
                <th className="px-5 py-4">Diferencia</th>
                <th className="px-5 py-4">Inferencia</th>
                <th className="px-5 py-4">Detalles</th>
              </tr>
            </thead>

            <tbody>

              {cargando && registros.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="
                      px-5 py-12 text-center
                      text-slate-400
                    "
                  >
                    Cargando historial...
                  </td>
                </tr>
              )}


              {!cargando && filtrados.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="
                      px-5 py-12 text-center
                      text-slate-400
                    "
                  >
                    {busqueda
                      ? 'No hay registros que coincidan con la búsqueda.'
                      : 'Todavía no hay simulaciones guardadas.'}
                  </td>
                </tr>
              )}


              {filtrados.map((item) => {

                const abierto =
                  detalleAbierto === item.id

                const cambioPositivo =
                  item.diferencia_kWh > 0

                const cambioNegativo =
                  item.diferencia_kWh < 0

                const colorCambio = cambioPositivo
                  ? 'text-rose-400'
                  : cambioNegativo
                    ? 'text-emerald-400'
                    : 'text-slate-300'

                return (
                    <Fragment key={item.id}>
                    <tr
                      key={`fila-${item.id}`}
                      className="
                        border-t border-slate-700/50
                        text-slate-300
                      "
                    >

                      <td className="px-5 py-4">
                        #{item.id}
                      </td>

                      <td className="px-5 py-4">
                        {formatearFecha(
                          item.fecha_ejecucion_utc
                        )}
                      </td>

                      <td className="px-5 py-4">
                        #{item.registro}
                      </td>

                      <td className="px-5 py-4">
                        {item.prediccion_original_kWh.toFixed(3)}
                        {' '}kWh
                      </td>

                      <td className="px-5 py-4">
                        {item.prediccion_escenario_kWh.toFixed(3)}
                        {' '}kWh
                      </td>

                      <td className={`
                        px-5 py-4 font-semibold
                        ${colorCambio}
                      `}>
                        {cambioPositivo ? '+' : ''}
                        {item.diferencia_kWh.toFixed(3)}
                        {' '}kWh
                      </td>

                      <td className="px-5 py-4">
                        {item.tiempo_inferencia_ms.toFixed(2)}
                        {' '}ms
                      </td>

                      <td className="px-5 py-4">

                        <button
                          type="button"
                          aria-expanded={abierto}
                          onClick={() =>
                            setDetalleAbierto(
                              abierto ? null : item.id
                            )
                          }
                          className="
                            flex items-center gap-1
                            text-cyan-400
                            hover:text-cyan-300
                          "
                        >
                          {abierto ? 'Ocultar' : 'Ver'}

                          {abierto
                            ? <ChevronUp size={16} />
                            : <ChevronDown size={16} />}
                        </button>

                      </td>
                    </tr>
                    

                    {/* Detalles del registro */}
                    {abierto && (
                      <tr
                        key={`detalle-${item.id}`}
                        className="bg-slate-900/50"
                      >
                        <td
                          colSpan={8}
                          className="px-6 py-5"
                        >

                          <div className="
                            grid grid-cols-2 gap-5
                            lg:grid-cols-4
                          ">

                            <div>
                              <p className="
                                text-xs text-slate-500
                              ">
                                Temperatura original
                              </p>
                              <p className="
                                mt-2 font-semibold text-white
                              ">
                                {item.temperatura_original.toFixed(2)}
                              </p>
                            </div>

                            <div>
                              <p className="
                                text-xs text-slate-500
                              ">
                                Temperatura modificada
                              </p>
                              <p className="
                                mt-2 font-semibold text-white
                              ">
                                {item.temperatura_modificada.toFixed(2)}
                              </p>
                            </div>

                            <div>
                              <p className="
                                text-xs text-slate-500
                              ">
                                Humedad original
                              </p>
                              <p className="
                                mt-2 font-semibold text-white
                              ">
                                {(item.humedad_original * 100).toFixed(1)}
                                {' '}%
                              </p>
                            </div>

                            <div>
                              <p className="
                                text-xs text-slate-500
                              ">
                                Humedad modificada
                              </p>
                              <p className="
                                mt-2 font-semibold text-white
                              ">
                                {(item.humedad_modificada * 100).toFixed(1)}
                                {' '}%
                              </p>
                            </div>

                            <div>
                              <p className="
                                text-xs text-slate-500
                              ">
                                Variación del consumo
                              </p>
                              <p className="
                                mt-2 font-semibold text-white
                              ">
                                {(
                                  (item.factor_consumo - 1) * 100
                                ).toFixed(1)}
                                {' '}%
                              </p>
                            </div>

                            <div>
                              <p className="
                                text-xs text-slate-500
                              ">
                                Factor de consumo
                              </p>
                              <p className="
                                mt-2 font-semibold text-white
                              ">
                                {item.factor_consumo.toFixed(2)}x
                              </p>
                            </div>

                            <div className="col-span-2">
                              <p className="
                                text-xs text-slate-500
                              ">
                                Fecha histórica predicha
                              </p>
                              <p className="
                                mt-2 font-semibold text-white
                              ">
                                {item.fecha_prediccion}
                              </p>
                            </div>

                          </div>

                        </td>
                      </tr>
                    )}

                  </Fragment>
                )
              })}

            </tbody>

          </table>

        </div>


        {/* Pie de la tabla */}
        <div className="
          border-t border-slate-700/50
          px-6 py-4 text-xs text-slate-500
        ">
          Mostrando {filtrados.length} de
          {' '}{registros.length} simulaciones consultadas.
          Máximo: las 50 más recientes.
        </div>

      </section>


      {/* Nota metodológica */}
      <div className="
        rounded-xl border border-cyan-500/20
        bg-cyan-500/5 p-4
      ">
        <p className="text-sm text-slate-400">
          El historial registra ejecuciones reales
          del simulador, pero las predicciones
          corresponden a escenarios históricos
          hipotéticos. La fecha de ejecución
          es independiente de la fecha del
          registro energético utilizado.
        </p>
      </div>

    </div>
  )
}
