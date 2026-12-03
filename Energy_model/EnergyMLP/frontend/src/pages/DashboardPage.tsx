
import { useEffect, useState } from 'react'

import {
  Zap,
  Activity,
  BrainCircuit,
  CloudSun,
} from 'lucide-react'

// COMPONENTES DEL DASHBOARD
import KpiCard from '../components/dashboard/KpiCard'
import ConsumptionChart from '../components/dashboard/ConsumptionChart'
import ApplianceBreakdown from '../components/dashboard/ApplianceBreakdown'
import TrainingCurvesChart from '../components/dashboard/TrainingCurvesChart'
import ModelComparisonChart from '../components/dashboard/ModelComparisonChart'
import ErrorAnalysisChart from '../components/dashboard/ErrorAnalysisChart'

// SERVICIOS FASTAPI
import {
  obtenerHistorico,
  obtenerMetricas,
  obtenerCircuitos,
  obtenerHistorialEntrenamiento,
  obtenerComparacionModelos,
  obtenerAnalisisErrores,
  type HistoricalPoint,
  type MetricasV2,
  type Circuito,
  type EpocaEntrenamiento,
  type ComparacionModelosResponse,
  type AnalisisErroresResponse,
} from '../services/api'


export default function DashboardPage() {

  // ==========================================
  // 1. ESTADOS DEL DASHBOARD
  // ==========================================

  // Histórico energético
  const [datosHistoricos, setDatosHistoricos] =
    useState<HistoricalPoint[]>([])

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Métricas del modelo
  const [metricas, setMetricas] =
    useState<MetricasV2 | null>(null)

  // Circuitos
  const [circuitos, setCircuitos] =
    useState<Circuito[]>([])

  const [cargandoCircuitos, setCargandoCircuitos] =
    useState(true)

  const [errorCircuitos, setErrorCircuitos] =
    useState<string | null>(null)

  // Curvas de entrenamiento
  const [datosEntrenamiento, setDatosEntrenamiento] =
    useState<EpocaEntrenamiento[]>([])

  const [cargandoEntrenamiento, setCargandoEntrenamiento] =
    useState(true)

  const [errorEntrenamiento, setErrorEntrenamiento] =
    useState<string | null>(null)

  // Comparación V1 vs V2
  const [comparacion, setComparacion] =
    useState<ComparacionModelosResponse | null>(null)

  const [cargandoComparacion, setCargandoComparacion] =
    useState(true)

  const [errorComparacion, setErrorComparacion] =
    useState<string | null>(null)

  // Análisis de errores y residuos
  const [analisisErrores, setAnalisisErrores] =
    useState<AnalisisErroresResponse | null>(null)

  const [cargandoErrores, setCargandoErrores] =
    useState(true)

  const [errorAnalisis, setErrorAnalisis] =
    useState<string | null>(null)


  // ==========================================
  // 2. CARGAR HISTÓRICO ENERGÉTICO
  // ==========================================

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarHistorico() {
      try {
        setCargando(true)
        setError(null)

        const respuesta = await obtenerHistorico(
          48,
          controlador.signal
        )

        if (!controlador.signal.aborted) {
          setDatosHistoricos(respuesta.datos)
        }

      } catch (err) {
        if (!controlador.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar el histórico'
          )
        }

      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false)
        }
      }
    }

    void cargarHistorico()

    return () => controlador.abort()
  }, [])


  // ==========================================
  // 3. CARGAR MÉTRICAS MLP V2
  // ==========================================

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarMetricas() {
      try {
        const respuesta = await obtenerMetricas(
          controlador.signal
        )

        if (!controlador.signal.aborted) {
          setMetricas(respuesta)
        }

      } catch (err) {
        if (!controlador.signal.aborted) {
          console.error(
            'Error al obtener métricas:',
            err
          )
        }
      }
    }

    void cargarMetricas()

    return () => controlador.abort()
  }, [])


  // ==========================================
  // 4. CARGAR CIRCUITOS
  // ==========================================

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarCircuitos() {
      try {
        setCargandoCircuitos(true)
        setErrorCircuitos(null)

        const respuesta = await obtenerCircuitos(
          48,
          controlador.signal
        )

        if (!controlador.signal.aborted) {
          setCircuitos(respuesta.datos)
        }

      } catch (err) {
        if (!controlador.signal.aborted) {
          setErrorCircuitos(
            err instanceof Error
              ? err.message
              : 'No se pudieron cargar los circuitos'
          )
        }

      } finally {
        if (!controlador.signal.aborted) {
          setCargandoCircuitos(false)
        }
      }
    }

    void cargarCircuitos()

    return () => controlador.abort()
  }, [])


  // ==========================================
  // 5. CARGAR CURVAS DE ENTRENAMIENTO
  // ==========================================

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarEntrenamiento() {
      try {
        setCargandoEntrenamiento(true)
        setErrorEntrenamiento(null)

        const respuesta = await obtenerHistorialEntrenamiento(
          controlador.signal
        )

        if (!controlador.signal.aborted) {
          setDatosEntrenamiento(respuesta.datos)
        }

      } catch (err) {
        if (!controlador.signal.aborted) {
          setErrorEntrenamiento(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar el entrenamiento'
          )
        }

      } finally {
        if (!controlador.signal.aborted) {
          setCargandoEntrenamiento(false)
        }
      }
    }

    void cargarEntrenamiento()

    return () => controlador.abort()
  }, [])


  // ==========================================
  // 6. CARGAR COMPARACIÓN V1 VS V2
  // ==========================================

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarComparacion() {
      try {
        setCargandoComparacion(true)
        setErrorComparacion(null)

        const respuesta = await obtenerComparacionModelos(
          controlador.signal
        )

        if (!controlador.signal.aborted) {
          setComparacion(respuesta)
        }

      } catch (err) {
        if (!controlador.signal.aborted) {
          setErrorComparacion(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar la comparación'
          )
        }

      } finally {
        if (!controlador.signal.aborted) {
          setCargandoComparacion(false)
        }
      }
    }

    void cargarComparacion()

    return () => controlador.abort()
  }, [])


  // ==========================================
  // 7. CARGAR ANÁLISIS DE ERRORES Y RESIDUOS
  // ==========================================

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarAnalisisErrores() {
      try {
        setCargandoErrores(true)
        setErrorAnalisis(null)

        const respuesta = await obtenerAnalisisErrores(
          controlador.signal
        )

        if (!controlador.signal.aborted) {
          setAnalisisErrores(respuesta)
        }

      } catch (err) {
        if (!controlador.signal.aborted) {
          setErrorAnalisis(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar el análisis de errores'
          )
        }

      } finally {
        if (!controlador.signal.aborted) {
          setCargandoErrores(false)
        }
      }
    }

    void cargarAnalisisErrores()

    return () => controlador.abort()
  }, [])


  // ==========================================
  // 8. DATOS PARA LAS TARJETAS KPI
  // ==========================================

  const ultimo = datosHistoricos.length > 0
    ? datosHistoricos[datosHistoricos.length - 1]
    : null

  const prediccion = ultimo
    ? ultimo.predichoKwh.toFixed(3)
    : null

  const consumo = ultimo
    ? ultimo.consumoActualKwh.toFixed(3)
    : null

  const precision = metricas
    ? metricas.mae_kWh.toFixed(3)
    : null

  const humedad = ultimo
    ? (ultimo.humedad * 100).toFixed(0)
    : null

  const clima = ultimo
    ? `${ultimo.temperatura.toFixed(1)} / ${humedad}`
    : null


  // ==========================================
  // 9. INTERFAZ COMPLETA DEL DASHBOARD
  // ==========================================

  return (
    <div className="w-full min-w-0 space-y-6">

      {/* ORIGEN DE DATOS */}
      <div className="flex items-center gap-2">

        <span className="h-2 w-2 rounded-full bg-cyan-400" />

        <p className="text-xs text-slate-400">
          Simulación histórica · Conjunto de prueba · MLP V2
        </p>

      </div>


      {/* ======================================
          FILA 1: TARJETAS KPI
      ====================================== */}

      <section className="
        grid grid-cols-1 gap-5
        sm:grid-cols-2 xl:grid-cols-4
      ">

        <KpiCard
          title="Predicción siguiente hora"
          value={prediccion}
          unit="kWh"
          description="MLP V2 · Último registro de la muestra"
          icon={Zap}
          accent="amber"
        />

        <KpiCard
          title="Consumo hora anterior"
          value={consumo}
          unit="kWh"
          description="Consumo histórico usado como entrada"
          icon={Activity}
          accent="emerald"
        />

        <KpiCard
          title="Precisión del modelo"
          value={precision}
          unit="kWh MAE"
          description={
            metricas
              ? `R²: ${metricas.r2.toFixed(4)} · ${metricas.registros} pruebas`
              : 'Consultando métricas de prueba'
          }
          icon={BrainCircuit}
          accent="cyan"
        />

        <KpiCard
          title="Condición climática"
          value={clima}
          unit="T. orig. / % HR"
          description="Temperatura original y humedad relativa"
          icon={CloudSun}
          accent="rose"
        />

      </section>


      {/* ======================================
          FILA 2: CONSUMO Y CIRCUITOS
      ====================================== */}

      <section className="
        grid grid-cols-1 gap-5
        xl:grid-cols-10
      ">

        <div className="min-w-0 xl:col-span-7">

          <ConsumptionChart
            data={datosHistoricos}
            loading={cargando}
          />

          {error && (
            <p
              role="alert"
              className="mt-3 text-sm text-rose-400"
            >
              {error}
            </p>
          )}

        </div>


        <div className="min-w-0 xl:col-span-3">

          <ApplianceBreakdown
            data={circuitos}
            loading={cargandoCircuitos}
          />

          {errorCircuitos && (
            <p
              role="alert"
              className="mt-3 text-sm text-rose-400"
            >
              {errorCircuitos}
            </p>
          )}

        </div>

      </section>


      {/* ======================================
          FILA 3: CURVAS DE ENTRENAMIENTO
      ====================================== */}

      <section className="w-full min-w-0">

        <TrainingCurvesChart
          data={datosEntrenamiento}
          loading={cargandoEntrenamiento}
        />

        {errorEntrenamiento && (
          <p
            role="alert"
            className="mt-3 text-sm text-rose-400"
          >
            {errorEntrenamiento}
          </p>
        )}

      </section>


      {/* ======================================
          FILA 4: COMPARACIÓN MLP V1 VS V2
      ====================================== */}

      <section className="w-full min-w-0">

        <ModelComparisonChart
          data={comparacion}
          loading={cargandoComparacion}
        />

        {errorComparacion && (
          <p
            role="alert"
            className="mt-3 text-sm text-rose-400"
          >
            {errorComparacion}
          </p>
        )}

      </section>


      {/* ======================================
          FILA 5: ANÁLISIS DE ERRORES Y RESIDUOS
      ====================================== */}

      <section className="w-full min-w-0">

        <ErrorAnalysisChart
          data={analisisErrores}
          loading={cargandoErrores}
        />

        {errorAnalisis && (
          <p
            role="alert"
            className="mt-3 text-sm text-rose-400"
          >
            {errorAnalisis}
          </p>
        )}

      </section>

    </div>
  )
}
