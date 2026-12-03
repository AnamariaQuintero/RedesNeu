
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts'

import {
  Activity,
  BarChart3,
  Target,
} from 'lucide-react'

import type {
  AnalisisErroresResponse,
} from '../../services/api'


interface Props {
  data: AnalisisErroresResponse | null
  loading?: boolean
}


// Formato de valores numéricos
function formato(valor: number): string {
  return valor.toFixed(4)
}


// Estilo compartido para los gráficos
const estiloTooltip = {
  backgroundColor: '#0F172A',
  border: '1px solid #334155',
  borderRadius: '10px',
  color: '#F8FAFC',
}


export default function ErrorAnalysisChart({
  data,
  loading = false,
}: Props) {

  // ESTADO DE CARGA
  if (loading) {
    return (
      <section className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">
        <div className="
          h-8 w-72 animate-pulse
          rounded-lg bg-slate-700
        " />

        <div className="
          mt-6 h-96 animate-pulse
          rounded-xl bg-slate-900/50
        " />
      </section>
    )
  }


  // SIN DATOS
  if (
    !data ||
    data.datos.length === 0 ||
    data.histograma.length === 0
  ) {
    return (
      <section className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-6
      ">
        <p className="text-sm text-slate-400">
          No hay datos disponibles para
          el análisis de errores.
        </p>
      </section>
    )
  }


  const estadisticas = data.estadisticas

  // Interpretación del sesgo promedio
  const interpretacionSesgo =
    estadisticas.sesgo_kWh > 0
      ? 'El modelo subestima en promedio'
      : estadisticas.sesgo_kWh < 0
        ? 'El modelo sobreestima en promedio'
        : 'El sesgo promedio es cero'


  return (
    <section className="
      w-full min-w-0 rounded-2xl
      border border-slate-800
      bg-slate-800/50 p-6
    ">

      {/* ======================================
          ENCABEZADO
      ====================================== */}

      <div className="
        flex flex-wrap items-start
        justify-between gap-4
      ">

        <div className="flex items-start gap-3">

          <div className="
            rounded-xl bg-rose-500/10
            p-3 text-rose-400
          ">
            <Activity size={23} />
          </div>

          <div>

            <h2 className="
              text-lg font-semibold text-white
            ">
              Análisis de errores y residuos
            </h2>

            <p className="
              mt-1 text-sm text-slate-400
            ">
              Evaluación de las predicciones
              reales de MLP V2
            </p>

          </div>
        </div>

        <div className="
          rounded-lg border border-slate-700
          bg-slate-900/50 px-4 py-2
        ">

          <p className="text-xs text-slate-400">
            Registros analizados
          </p>

          <p className="text-lg font-bold text-white">
            {data.registros.toLocaleString('es-CO')}
          </p>

        </div>

      </div>


      {/* ======================================
          ESTADÍSTICAS DEL ERROR
      ====================================== */}

      <div className="
        mt-6 grid grid-cols-2 gap-3
        md:grid-cols-3 xl:grid-cols-5
      ">

        {[
          {
            nombre: 'MAE',
            valor: estadisticas.mae_kWh,
            color: 'text-cyan-400',
          },
          {
            nombre: 'RMSE',
            valor: estadisticas.rmse_kWh,
            color: 'text-purple-400',
          },
          {
            nombre: 'Sesgo medio',
            valor: estadisticas.sesgo_kWh,
            color: 'text-amber-400',
          },
          {
            nombre: 'Error máximo',
            valor: estadisticas.error_maximo_kWh,
            color: 'text-rose-400',
          },
          {
            nombre: 'Percentil 95',
            valor: estadisticas.percentil_95_kWh,
            color: 'text-emerald-400',
          },
        ].map((metrica) => (

          <div
            key={metrica.nombre}
            className="
              min-w-0 rounded-xl
              border border-slate-700/60
              bg-slate-900/50 p-4
            "
          >

            <p className="
              text-xs text-slate-400
            ">
              {metrica.nombre}
            </p>

            <p className={`
              mt-2 text-lg font-bold
              ${metrica.color}
            `}>
              {formato(metrica.valor)}
            </p>

            <p className="
              mt-1 text-xs text-slate-500
            ">
              kWh
            </p>

          </div>

        ))}

      </div>


      {/* ======================================
          GRÁFICAS 1 Y 2
      ====================================== */}

      <div className="
        mt-6 grid grid-cols-1 gap-5
        xl:grid-cols-2
      ">

        {/* GRÁFICA 1: ERROR ABSOLUTO */}
        <div className="
          min-w-0 rounded-xl
          border border-slate-700/60
          bg-slate-900/40 p-4
        ">

          <div className="flex items-center gap-2">

            <Activity
              size={18}
              className="text-cyan-400"
            />

            <h3 className="
              text-sm font-semibold text-white
            ">
              Error absoluto por registro
            </h3>

          </div>

          <p className="
            mt-2 text-xs text-slate-400
          ">
            Diferencia absoluta entre el consumo
            real y la predicción.
          </p>

          <div className="
            mt-5 h-72 w-full min-w-0
          ">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <LineChart
                data={data.datos}
                margin={{
                  top: 10,
                  right: 15,
                  left: 0,
                  bottom: 10,
                }}
              >

                <CartesianGrid
                  stroke="#334155"
                  strokeDasharray="3 4"
                  vertical={false}
                />

                <XAxis
                  type="number"
                  dataKey="registro"
                  domain={['dataMin', 'dataMax']}
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickCount={6}
                />

                <YAxis
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={45}
                  domain={[0, 'auto']}
                  tickFormatter={(valor: number) =>
                    valor.toFixed(2)
                  }
                />

                <Tooltip
                  contentStyle={estiloTooltip}
                  labelFormatter={(valor) =>
                    `Registro ${valor}`
                  }
                  formatter={(valor) => [
                    `${Number(valor).toFixed(5)} kWh`,
                    'Error absoluto',
                  ]}
                />

                <Line
                  type="monotone"
                  dataKey="error_absoluto_kWh"
                  name="Error absoluto"
                  stroke="#22D3EE"
                  strokeWidth={1.8}
                  dot={false}
                  activeDot={{ r: 4 }}
                  isAnimationActive={false}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

          <p className="
            mt-2 text-center text-xs
            text-slate-500
          ">
            Número de registro de prueba
          </p>

        </div>


        {/* GRÁFICA 2: HISTOGRAMA */}
        <div className="
          min-w-0 rounded-xl
          border border-slate-700/60
          bg-slate-900/40 p-4
        ">

          <div className="flex items-center gap-2">

            <BarChart3
              size={18}
              className="text-purple-400"
            />

            <h3 className="
              text-sm font-semibold text-white
            ">
              Distribución de residuos
            </h3>

          </div>

          <p className="
            mt-2 text-xs text-slate-400
          ">
            Frecuencia de los errores positivos
            y negativos.
          </p>

          <div className="
            mt-5 h-72 w-full min-w-0
          ">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <BarChart
                data={data.histograma}
                margin={{
                  top: 10,
                  right: 10,
                  left: 0,
                  bottom: 10,
                }}
              >

                <CartesianGrid
                  stroke="#334155"
                  strokeDasharray="3 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="centro"
                  stroke="#94A3B8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  interval={3}
                  tickFormatter={(valor: number) =>
                    valor.toFixed(2)
                  }
                />

                <YAxis
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                  width={40}
                />

                <Tooltip
                  contentStyle={estiloTooltip}
                  labelFormatter={(valor) =>
                    `Residuo: ${Number(valor).toFixed(4)} kWh`
                  }
                  formatter={(valor) => [
                    Number(valor),
                    'Frecuencia',
                  ]}
                />

                <Bar
                  dataKey="frecuencia"
                  name="Frecuencia"
                  fill="#A78BFA"
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={false}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

          <p className="
            mt-2 text-center text-xs
            text-slate-500
          ">
            Residuo (kWh)
          </p>

        </div>

      </div>


      {/* ======================================
          GRÁFICA 3: RESIDUOS VS PREDICCIÓN
      ====================================== */}

      <div className="
        mt-5 min-w-0 rounded-xl
        border border-slate-700/60
        bg-slate-900/40 p-4
      ">

        <div className="flex items-center gap-2">

          <Target
            size={18}
            className="text-emerald-400"
          />

          <h3 className="
            text-sm font-semibold text-white
          ">
            Residuos frente al consumo predicho
          </h3>

        </div>

        <p className="
          mt-2 text-xs text-slate-400
        ">
          Permite identificar sesgos, valores
          atípicos y patrones en los errores.
        </p>

        <div className="
          mt-5 h-80 w-full min-w-0
        ">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <ScatterChart
              margin={{
                top: 10,
                right: 20,
                left: 0,
                bottom: 10,
              }}
            >

              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 4"
              />

              <XAxis
                type="number"
                dataKey="predicho_kWh"
                name="Consumo predicho"
                unit=" kWh"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={['auto', 'auto']}
              />

              <YAxis
                type="number"
                dataKey="residuo_kWh"
                name="Residuo"
                unit=" kWh"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={65}
                domain={['auto', 'auto']}
              />

              <Tooltip
                cursor={{
                  strokeDasharray: '3 3',
                }}
                contentStyle={estiloTooltip}
                formatter={(valor) =>
                  Number(valor).toFixed(5)
                }
              />

              {/* Línea de error cero */}
              <ReferenceLine
                y={0}
                stroke="#F59E0B"
                strokeWidth={2}
                strokeDasharray="5 5"
              />

              <Scatter
                name="Residuos MLP V2"
                data={data.datos}
                fill="#34D399"
                fillOpacity={0.55}
                isAnimationActive={false}
              />

            </ScatterChart>

          </ResponsiveContainer>

        </div>

        <p className="
          mt-2 text-center text-xs
          text-slate-500
        ">
          Consumo predicho (kWh)
        </p>

      </div>


      {/* ======================================
          INTERPRETACIÓN
      ====================================== */}

      <div className="
        mt-6 rounded-xl border border-slate-700/60
        bg-slate-900/50 p-4
      ">

        <h3 className="
          text-sm font-semibold text-white
        ">
          Interpretación del análisis
        </h3>

        <p className="
          mt-3 text-sm leading-6
          text-slate-300
        ">
          El modelo presenta un error absoluto
          medio de{' '}

          <strong className="text-cyan-400">
            {formato(estadisticas.mae_kWh)} kWh
          </strong>

          {' '}y un RMSE de{' '}

          <strong className="text-purple-400">
            {formato(estadisticas.rmse_kWh)} kWh
          </strong>.
        </p>

        <p className="
          mt-2 text-sm leading-6
          text-slate-300
        ">
          El sesgo promedio es de{' '}

          <strong className="text-amber-400">
            {formato(estadisticas.sesgo_kWh)} kWh
          </strong>.

          {' '}{interpretacionSesgo}.
        </p>

        <p className="
          mt-2 text-sm leading-6
          text-slate-300
        ">
          El 95 % de los registros presenta
          un error absoluto de hasta{' '}

          <strong className="text-emerald-400">
            {formato(estadisticas.percentil_95_kWh)} kWh
          </strong>.
        </p>

        <p className="
          mt-4 border-t border-slate-700/50
          pt-4 text-xs leading-5
          text-slate-500
        ">
          Residuo = consumo real − consumo predicho.
          Los puntos sobre la línea cero indican
          subestimación y los puntos debajo indican
          sobreestimación. Los patrones observados
          deben analizarse antes de concluir que
          existe sesgo sistemático.
        </p>

      </div>

    </section>
  )
}
