
import { useEffect, useState } from 'react'
import { Info } from 'lucide-react'

import ScenarioControls from '../components/simulator/ScenarioControls'
import PredictionComparison from '../components/simulator/PredictionComparison'
import RecordSelector from '../components/simulator/RecordSelector'
import HistoricalConsumptionControl from '../components/simulator/HistoricalConsumptionControl'

import {
  obtenerEscenarioBase,
  simularEscenario,
  type EscenarioBase,
  type ResultadoSimulacion,
} from '../services/api'


export default function SimulatorPage() {

  // ==========================================
  // 1. ESTADOS DEL REGISTRO HISTÓRICO
  // ==========================================

  const [base, setBase] =
    useState<EscenarioBase | null>(null)

  const [registroSeleccionado, setRegistroSeleccionado] =
    useState(47)

  const [cargandoRegistro, setCargandoRegistro] =
    useState(false)


  // ==========================================
  // 2. ESTADOS DE LOS CONTROLES
  // ==========================================

  const [temperatura, setTemperatura] = useState(0)

  // En React la humedad se representa de 0 a 100 %
  const [humedad, setHumedad] = useState(0)

  // Variación porcentual del consumo histórico
  const [variacionConsumo, setVariacionConsumo] =
    useState(0)


  // ==========================================
  // 3. ESTADOS DE LA SIMULACIÓN
  // ==========================================

  const [resultado, setResultado] =
    useState<ResultadoSimulacion | null>(null)

  const [cargando, setCargando] = useState(true)

  const [simulando, setSimulando] = useState(false)

  const [error, setError] =
    useState<string | null>(null)


  // ==========================================
  // 4. CARGAR REGISTRO INICIAL
  // ==========================================

  useEffect(() => {

    const controlador = new AbortController()

    async function cargarBase() {

      try {
        setCargando(true)
        setError(null)

        // 47 es solamente el registro inicial
        const datos = await obtenerEscenarioBase(
          47,
          controlador.signal
        )

        if (controlador.signal.aborted) return

        // Guardar escenario histórico
        setBase(datos)

        // Actualizar registro seleccionado
        setRegistroSeleccionado(datos.registro)

        // Cargar temperatura original
        setTemperatura(datos.temperatura)

        // Convertir humedad de 0-1 a porcentaje
        setHumedad(datos.humedad * 100)

        // Escenario original sin modificaciones
        setVariacionConsumo(0)

        setResultado(null)

      } catch (err) {

        if (!controlador.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar el escenario inicial'
          )
        }

      } finally {

        if (!controlador.signal.aborted) {
          setCargando(false)
        }

      }
    }

    void cargarBase()

    return () => controlador.abort()

  }, [])


  // ==========================================
  // 5. CARGAR OTRO REGISTRO HISTÓRICO
  // ==========================================

  async function aplicarRegistro() {

    if (
      !base ||
      cargandoRegistro ||
      simulando ||
      registroSeleccionado === base.registro
    ) {
      return
    }

    try {

      setCargandoRegistro(true)
      setError(null)

      // Obtener el registro elegido por el usuario
      const nuevoRegistro = await obtenerEscenarioBase(
        registroSeleccionado
      )

      // Actualizar registro activo
      setBase(nuevoRegistro)

      setRegistroSeleccionado(
        nuevoRegistro.registro
      )

      // Cargar las condiciones del nuevo registro
      setTemperatura(nuevoRegistro.temperatura)

      setHumedad(
        nuevoRegistro.humedad * 100
      )

      // Reiniciar variaciones anteriores
      setVariacionConsumo(0)

      // Limpiar predicciones anteriores
      setResultado(null)

      console.log(
        'Registro activo actualizado:',
        nuevoRegistro.registro
      )

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible cargar el registro'
      )

    } finally {

      setCargandoRegistro(false)

    }
  }


  // ==========================================
  // 6. EJECUTAR SIMULACIÓN CON LA MLP V2
  // ==========================================

  async function ejecutarSimulacion() {

    if (
      !base ||
      simulando ||
      cargandoRegistro
    ) {
      return
    }

    // No utilizar una selección que aún no se cargó
    if (registroSeleccionado !== base.registro) {
      setError(
        'Primero debes presionar "Cargar registro" ' +
        'para activar el registro seleccionado.'
      )
      return
    }

    try {

      setSimulando(true)
      setError(null)
      setResultado(null)

      // Registro activo, no un valor estático
      const registroActual = base.registro

      // Convertir variación porcentual a factor
      // Ejemplo: +15 % = 1.15
      const factorConsumo =
        1 + variacionConsumo / 100

      // Ejecutar MLP V2 desde FastAPI
      const respuesta = await simularEscenario(
        registroActual,
        temperatura,
        humedad / 100,
        factorConsumo
      )

      // Verificar que el backend utilizó el registro
      if (respuesta.registro !== registroActual) {
        throw new Error(
          'La respuesta no coincide con el registro activo'
        )
      }

      // Guardar resultado para mostrarlo
      setResultado(respuesta)

      console.log(
        'Simulación ejecutada correctamente:',
        {
          registro: respuesta.registro,
          temperatura,
          humedad,
          variacionConsumo,
          prediccion: respuesta.prediccion_escenario_kWh,
          diferencia: respuesta.diferencia_kWh
        }
      )

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible ejecutar la simulación'
      )

    } finally {

      setSimulando(false)

    }
  }


  // ==========================================
  // 7. RESTABLECER VALORES ORIGINALES
  // ==========================================

  function restablecer() {

    if (!base || simulando || cargandoRegistro) {
      return
    }

    // Recuperar temperatura original
    setTemperatura(base.temperatura)

    // Recuperar humedad original
    setHumedad(base.humedad * 100)

    // Consumo histórico sin modificaciones
    setVariacionConsumo(0)

    // Limpiar resultados anteriores
    setResultado(null)

    // Limpiar errores
    setError(null)

    console.log(
      'Escenario restablecido:',
      base.registro
    )
  }


  // ==========================================
  // 8. ESTADO DE CARGA INICIAL
  // ==========================================

  if (cargando) {

    return (
      <div
        className="
          h-80 animate-pulse rounded-2xl
          bg-slate-800/40
        "
      />
    )
  }


  // ==========================================
  // 9. ERROR AL CARGAR ESCENARIO
  // ==========================================

  if (!base) {

    return (
      <div
        role="alert"
        className="
          rounded-2xl border border-rose-500/20
          bg-rose-500/5 p-6
        "
      >
        <h2 className="font-semibold text-rose-400">
          Escenario no disponible
        </h2>

        <p className="mt-2 text-sm text-slate-300">
          {error ?? 'No se pudo cargar el registro.'}
        </p>
      </div>
    )
  }


  // ==========================================
  // 10. INTERFAZ DEL SIMULADOR
  // ==========================================

  return (
    <div className="space-y-6">

      {/* INFORMACIÓN DEL ESCENARIO ACTIVO */}
      <section
        className="
          flex items-start gap-3 rounded-xl
          border border-cyan-500/20
          bg-cyan-500/5 p-4
        "
      >

        <Info
          size={20}
          className="shrink-0 text-cyan-400"
        />

        <div>

          <p className="
            text-sm font-medium text-cyan-300
          ">
            Escenario histórico de referencia
          </p>

          <p className="
            mt-1 text-xs text-slate-400
          ">
            Registro #{base.registro}
            {' '}del conjunto de prueba
            {' '}· {base.fecha_prediccion}
          </p>

          <p className="
            mt-2 text-xs text-slate-500
          ">
            Puedes modificar temperatura, humedad
            y consumo histórico. Las características
            derivadas del consumo se ajustan
            proporcionalmente.
          </p>

        </div>

      </section>


      {/* SELECTOR DINÁMICO DE REGISTROS */}
      <RecordSelector
        selected={registroSeleccionado}
        active={base.registro}
        total={base.total_registros}
        busy={cargandoRegistro || simulando}
        onChange={(valor) => {
          setRegistroSeleccionado(valor)
          setResultado(null)
          setError(null)
        }}
        onApply={() => {
          void aplicarRegistro()
        }}
      />


      {/* VARIACIÓN DEL CONSUMO HISTÓRICO */}
      <HistoricalConsumptionControl
        variacion={variacionConsumo}
        disabled={simulando || cargandoRegistro}
        onChange={(valor) => {
          setVariacionConsumo(valor)
          setResultado(null)
        }}
      />


      {/* CONTROLES Y RESULTADOS */}
      <div
        className="
          grid grid-cols-1 gap-6
          xl:grid-cols-12
        "
      >

        {/* CONTROLES DE TEMPERATURA Y HUMEDAD */}
        <div className="min-w-0 xl:col-span-5">

          <ScenarioControls
            temperatura={temperatura}
            humedad={humedad}

            temperaturaOriginal={base.temperatura}
            humedadOriginal={base.humedad * 100}

            onTemperaturaChange={(valor) => {
              setTemperatura(valor)
              setResultado(null)
            }}

            onHumedadChange={(valor) => {
              setHumedad(valor)
              setResultado(null)
            }}

            onSimular={() => {
              void ejecutarSimulacion()
            }}

            onRestablecer={restablecer}

            simulando={
              simulando || cargandoRegistro
            }
          />

        </div>


        {/* RESULTADOS DE LA MLP V2 */}
        <div className="min-w-0 xl:col-span-7">

          <PredictionComparison
            resultado={resultado}
          />

          {error && (
            <div
              role="alert"
              className="
                mt-4 rounded-xl
                border border-rose-500/20
                bg-rose-500/5 p-4
              "
            >
              <p className="text-sm text-rose-400">
                {error}
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  )
}
