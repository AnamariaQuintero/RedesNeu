
import {
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { GitCompare, Trophy } from 'lucide-react'

import type {
  ComparacionModelosResponse,
  MetricasComparacion,
} from '../../services/api'


interface Props {
  data: ComparacionModelosResponse | null
  loading?: boolean
}

type ClaveMetrica = 'mae_kWh' | 'rmse_kWh' | 'r2'

const metricas = [
  {
    clave: 'mae_kWh',
    titulo: 'Error absoluto medio',
    abreviatura: 'MAE',
    unidad: 'kWh',
    menorEsMejor: true,
  },
  {
    clave: 'rmse_kWh',
    titulo: 'Raíz del error cuadrático medio',
    abreviatura: 'RMSE',
    unidad: 'kWh',
    menorEsMejor: true,
  },
  {
    clave: 'r2',
    titulo: 'Coeficiente de determinación',
    abreviatura: 'R²',
    unidad: '',
    menorEsMejor: false,
  },
] as const


function formatear(valor: number | null): string {
  return valor === null ? 'N/D' : valor.toFixed(6)
}


function obtenerMejor(
  modelos: MetricasComparacion[],
  clave: ClaveMetrica,
  menorEsMejor: boolean
): string {

  const disponibles = modelos.filter(
    (modelo) => modelo[clave] !== null
  )

  if (disponibles.length !== 2) {
    return 'No disponible'
  }

  const [v1, v2] = disponibles

  const valor1 = v1[clave] as number
  const valor2 = v2[clave] as number

  if (Math.abs(valor1 - valor2) < 1e-10) {
    return 'Empate'
  }

  if (menorEsMejor) {
    return valor1 < valor2 ? v1.modelo : v2.modelo
  }

  return valor1 > valor2 ? v1.modelo : v2.modelo
}


export default function ModelComparisonChart({
  data,
  loading = false,
}: Props) {

  if (loading) {
    return (
      <section className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">
        <div className="
          h-8 w-64 animate-pulse
          rounded bg-slate-700
        " />

        <div className="
          mt-6 h-80 animate-pulse
          rounded-xl bg-slate-900/60
        " />
      </section>
    )
  }

  if (!data || !data.comparables || data.modelos.length !== 2) {
    return (
      <section className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
        text-sm text-slate-400
      ">
        No hay resultados de comparación disponibles.
      </section>
    )
  }

  const colores = ['#22D3EE', '#A78BFA']

  return (
    <section className="
      min-w-0 rounded-2xl
      border border-slate-800
      bg-slate-800/50 p-6
    ">

      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-start justify-between gap-4">

        <div className="flex items-start gap-3">

          <div className="
            rounded-xl bg-cyan-500/10
            p-3 text-cyan-400
          ">
            <GitCompare size={23} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Comparación MLP V1 vs. MLP V2
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Evaluación de rendimiento sobre el mismo
              conjunto de prueba
            </p>
          </div>

        </div>

        <div className="
          rounded-lg border border-slate-700
          bg-slate-900/50 px-4 py-2
        ">
          <p className="text-xs text-slate-400">
            Registros evaluados
          </p>

          <p className="text-lg font-bold text-white">
            {data.registros.toLocaleString('es-CO')}
          </p>
        </div>

      </div>


      {/* TARJETAS DE LOS DOS MODELOS */}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

        {data.modelos.map((modelo, index) => (

          <div
            key={modelo.modelo}
            className="
              rounded-xl border border-slate-700/70
              bg-slate-900/50 p-4
            "
          >

            <div className="flex items-center gap-2">

              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: colores[index] }}
              />

              <h3 className="font-semibold text-white">
                {modelo.modelo}
              </h3>

            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">

              <div>
                <p className="text-xs text-slate-400">
                  MAE
                </p>

                <p className="mt-1 text-sm font-bold text-white">
                  {formatear(modelo.mae_kWh)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  RMSE
                </p>

                <p className="mt-1 text-sm font-bold text-white">
                  {formatear(modelo.rmse_kWh)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  R²
                </p>

                <p className="mt-1 text-sm font-bold text-white">
                  {formatear(modelo.r2)}
                </p>
              </div>

            </div>

          </div>

        ))}

      </div>


      {/* GRÁFICAS POR MÉTRICA */}

      <div className="
        mt-6 grid grid-cols-1 gap-4
        xl:grid-cols-3
      ">

        {metricas.map((metrica) => {

          const ganador = obtenerMejor(
            data.modelos,
            metrica.clave,
            metrica.menorEsMejor
          )

          const datosGrafica = data.modelos.map(
            (modelo, index) => ({
              modelo: modelo.modelo,
              valor: modelo[metrica.clave],
              color: colores[index],
            })
          )

          return (

            <div
              key={metrica.clave}
              className="
                min-w-0 rounded-xl
                border border-slate-700/60
                bg-slate-900/40 p-4
              "
            >

              <h3 className="text-sm font-semibold text-white">
                {metrica.abreviatura}
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                {metrica.titulo}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {metrica.menorEsMejor
                  ? 'Menor valor = mejor'
                  : 'Mayor valor = mejor'}
              </p>


              <div className="mt-5 h-48 w-full">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <BarChart
                    data={datosGrafica}
                    layout="vertical"
                    margin={{
                      top: 8,
                      right: 12,
                      left: 5,
                      bottom: 5,
                    }}
                  >

                    <CartesianGrid
                      stroke="#334155"
                      strokeDasharray="3 4"
                      horizontal={false}
                    />

                    <XAxis
                      type="number"
                      domain={['auto', 'auto']}
                      stroke="#94A3B8"
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                      tickFormatter={(valor: number) =>
                        valor.toFixed(2)
                      }
                    />

                    <YAxis
                      type="category"
                      dataKey="modelo"
                      stroke="#CBD5E1"
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                      width={57}
                    />

                    <Tooltip
                      cursor={{
                        fill: 'rgba(148,163,184,0.08)',
                      }}
                      contentStyle={{
                        backgroundColor: '#0F172A',
                        border: '1px solid #334155',
                        borderRadius: 10,
                        color: '#F8FAFC',
                      }}
                      formatter={(valor) => [
                        `${Number(valor).toFixed(6)} ${
                          metrica.unidad
                        }`,
                        metrica.abreviatura,
                      ]}
                    />

                    <Bar
                      dataKey="valor"
                      barSize={24}
                      radius={[0, 5, 5, 0]}
                      isAnimationActive={false}
                    >

                      {datosGrafica.map((fila) => (
                        <Cell
                          key={fila.modelo}
                          fill={fila.color}
                        />
                      ))}

                    </Bar>

                  </BarChart>

                </ResponsiveContainer>

              </div>


              <div className="
                mt-3 flex items-center gap-2
                border-t border-slate-700/50 pt-3
              ">

                <Trophy
                  size={15}
                  className="shrink-0 text-amber-400"
                />

                <p className="text-xs text-slate-300">
                  Mejor resultado:{' '}
                  <span className="font-semibold text-white">
                    {ganador}
                  </span>
                </p>

              </div>

            </div>

          )
        })}

      </div>


      {/* CONCLUSIÓN AUTOMÁTICA */}

      <div className="
        mt-6 rounded-xl border border-slate-700/60
        bg-slate-900/50 p-4
      ">

        <p className="text-sm text-slate-300">

          <span className="font-semibold text-white">
            Resultado general por MAE:
          </span>{' '}

          <span className="font-semibold text-emerald-400">
            {data.mejor_modelo_mae}
          </span>

          {' '}obtuvo el menor error absoluto medio
          en el conjunto de prueba.

        </p>

        <p className="mt-2 text-xs leading-5 text-slate-500">
          Los resultados se calculan a partir de las
          predicciones reales exportadas de Google Colab.
          Una arquitectura más compleja no garantiza
          un mejor rendimiento predictivo.
        </p>

      </div>

    </section>
  )
}
