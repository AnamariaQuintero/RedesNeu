
const API_URL = 'http://127.0.0.1:8000'

export interface HealthResponse {
  status: string
  service: string
  model_loaded: boolean
  message: string
}

export async function verificarConexion(): Promise<HealthResponse> {
  const respuesta = await fetch(`${API_URL}/api/health`, {
    cache: 'no-store',
  })

  if (!respuesta.ok) {
    throw new Error('No se pudo conectar con FastAPI')
  }

  return respuesta.json()
}


export interface HistoricalPoint {
  fecha: string
  realKwh: number
  predichoKwh: number
  consumoActualKwh: number
  temperatura: number
  humedad: number
}

export interface HistoricalResponse {
  modelo: string
  origen: string
  unidad: string
  total: number
  datos: HistoricalPoint[]
}

// Obtener predicciones históricas de FastAPI
export async function obtenerHistorico(
  hours: 24 | 48 = 48,
  signal?: AbortSignal
): Promise<HistoricalResponse> {

  const respuesta = await fetch(
    `${API_URL}/api/historical-sample?hours=${hours}`,
    { signal }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error al obtener datos históricos: ${respuesta.status}`
    )
  }

  const resultado: HistoricalResponse = await respuesta.json()

  if (!Array.isArray(resultado.datos)) {
    throw new Error('Respuesta histórica inválida')
  }

  return resultado
}


export interface MetricasV2 {
  modelo: string
  registros: number
  periodo: string
  mae_kWh: number
  mse_kWh2: number
  rmse_kWh: number
  r2: number
}

export async function obtenerMetricas(
  signal?: AbortSignal
): Promise<MetricasV2> {

  const respuesta = await fetch(
    `${API_URL}/api/metrics`,
    { signal }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error obteniendo métricas: ${respuesta.status}`
    )
  }

  return respuesta.json()
}


/* CONSULTA DEL CONSUMO POR CIRCUITOS */

export interface Circuito {
  nombre: string
  consumoKwh: number
}

export interface CircuitosResponse {
  origen: string
  unidad: string
  ventana_horas: number
  fecha_consumo: string
  fecha_prediccion: string
  total_circuitos: number
  datos: Circuito[]
}

export async function obtenerCircuitos(
  hours: 24 | 48 = 48,
  signal?: AbortSignal
): Promise<CircuitosResponse> {

  const respuesta = await fetch(
    `${API_URL}/api/circuits?hours=${hours}`,
    {
      signal,
      cache: 'no-store'
    }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error al obtener circuitos: ${respuesta.status}`
    )
  }

  const resultado: CircuitosResponse = await respuesta.json()

  if (!Array.isArray(resultado.datos)) {
    throw new Error('Respuesta de circuitos inválida')
  }

  return resultado
}


/* SERVICIOS DEL SIMULADOR MLP V2 */

// Escenario histórico original
export interface EscenarioBase {
  modelo: string
  origen: string
  registro: number
  fecha_entrada: string
  fecha_prediccion: string
  temperatura: number
  humedad: number
  consumo_actual_kWh: number
  consumo_real_siguiente_hora_kWh: number
  total_variables: number
  variables: Record<string, number>
  total_registros: number
}

// Resultado de la simulación
export interface ResultadoSimulacion {
  modelo: string
  registro: number
  fecha_prediccion: string
  unidad: string
  prediccion_original_kWh: number
  prediccion_escenario_kWh: number
  diferencia_kWh: number
  temperatura_original: number
  temperatura_modificada: number
  humedad_original: number
  humedad_modificada: number
  tiempo_inferencia_ms: number
  factor_consumo: number
  variacion_consumo_pct: number
  consumo_actual_original_kWh: number
  consumo_actual_escenario_kWh: number
}

// Consultar escenario original
export async function obtenerEscenarioBase(
  registro = 47,
  signal?: AbortSignal
): Promise<EscenarioBase> {

  const respuesta = await fetch(
    `${API_URL}/api/simulator/baseline?registro=${registro}`,
    { signal, cache: 'no-store' }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error al obtener escenario: ${respuesta.status}`
    )
  }

  return respuesta.json()
}

// Ejecutar predicción del escenario modificado

export async function simularEscenario(
  registro: number,
  temperatura: number,
  humedad: number,
  factorConsumo: number = 1
): Promise<ResultadoSimulacion> {

  const respuesta = await fetch(
    `${API_URL}/api/simulator/predict`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        registro,
        temperatura,
        humedad,
        factor_consumo: factorConsumo
      })
    }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error al ejecutar simulación: ${respuesta.status}`
    )
  }

  return respuesta.json()
}



/* SERVICIOS DEL ANÁLISIS EXPLORATORIO */

export interface EDAResumen {
  registros: number
  promedio_kWh: number
  mediana_kWh: number
  minimo_kWh: number
  maximo_kWh: number
  desviacion_kWh: number
  percentil_95_kWh: number
  energia_total_kWh: number
}

export interface EDAHora {
  hora: string
  promedio_kWh: number | null
  registros: number
}

export interface EDADistribucion {
  rango: string
  limite_inferior: number
  limite_superior: number
  frecuencia: number
}

export interface EDADia {
  dia: string
  promedio_kWh: number | null
  registros: number
}

export interface EDAResponse {
  dataset: string
  origen: string
  unidad: string
  fecha_inicio: string
  fecha_fin: string
  resumen: EDAResumen
  consumo_por_hora: EDAHora[]
  distribucion: EDADistribucion[]
  consumo_por_dia: EDADia[]
}

export async function obtenerResumenEDA(
  signal?: AbortSignal
): Promise<EDAResponse> {

  const respuesta = await fetch(
    `${API_URL}/api/eda/overview`,
    {
      signal,
      cache: 'no-store'
    }
  )

  if (!respuesta.ok) {
    throw new Error(
      `No se pudo cargar el EDA: ${respuesta.status}`
    )
  }

  const datos: EDAResponse = await respuesta.json()

  if (
    !datos.resumen ||
    !Array.isArray(datos.consumo_por_hora) ||
    !Array.isArray(datos.distribucion) ||
    !Array.isArray(datos.consumo_por_dia)
  ) {
    throw new Error('Respuesta EDA inválida')
  }

  return datos
}


/* ARQUITECTURA DEL MODELO MLP V2 */

export interface CapaMLP {
  indice: number
  nombre: string
  tipo: string
  unidades: number | null
  activacion: string | null
  parametros: number
  dropout: number | null
}

export interface ArquitecturaMLP {
  modelo: string
  framework: string
  tipo_problema: string
  objetivo: string
  unidad_salida: string

  total_variables: number
  variables_entrada: string[]

  total_capas: number
  total_capas_densas: number

  arquitectura_densa: number[]
  parametros_totales: number
  normalizador: string

  capas: CapaMLP[]
}

export async function obtenerArquitectura(
  signal?: AbortSignal
): Promise<ArquitecturaMLP> {

  const respuesta = await fetch(
    `${API_URL}/api/model/architecture`,
    {
      signal,
      cache: 'no-store'
    }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error al consultar arquitectura: ${respuesta.status}`
    )
  }

  const datos: ArquitecturaMLP = await respuesta.json()

  if (
    !Array.isArray(datos.arquitectura_densa) ||
    !Array.isArray(datos.variables_entrada) ||
    !Array.isArray(datos.capas)
  ) {
    throw new Error('Respuesta de arquitectura inválida')
  }

  return datos
}


/* HISTORIAL DE SIMULACIONES */

export interface SimulacionHistorial {
  id: number
  fecha_ejecucion_utc: string
  fecha_prediccion: string
  modelo: string
  registro: number

  temperatura_original: number
  temperatura_modificada: number

  humedad_original: number
  humedad_modificada: number

  factor_consumo: number

  prediccion_original_kWh: number
  prediccion_escenario_kWh: number
  diferencia_kWh: number

  tiempo_inferencia_ms: number
}

export interface HistorialResponse {
  origen: string
  total: number
  datos: SimulacionHistorial[]
}

export async function obtenerHistorial(
  limit: number = 50,
  signal?: AbortSignal
): Promise<HistorialResponse> {

  const respuesta = await fetch(
    `${API_URL}/api/history?limit=${limit}`,
    {
      signal,
      cache: 'no-store'
    }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error consultando historial: ${respuesta.status}`
    )
  }

  const resultado: HistorialResponse =
    await respuesta.json()

  if (!Array.isArray(resultado.datos)) {
    throw new Error(
      'Respuesta del historial inválida'
    )
  }

  return resultado
}


/* HISTORIAL DE ENTRENAMIENTO MLP V2 */

export interface EpocaEntrenamiento {
  epoca: number
  loss: number
  val_loss: number
}

export interface HistorialEntrenamientoResponse {
  modelo: string
  origen: string
  total_epocas: number
  datos: EpocaEntrenamiento[]
}

export async function obtenerHistorialEntrenamiento(
  signal?: AbortSignal
): Promise<HistorialEntrenamientoResponse> {

  const respuesta = await fetch(
    `${API_URL}/api/dashboard/training-history`,
    {
      signal,
      cache: 'no-store'
    }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error al cargar entrenamiento: ${respuesta.status}`
    )
  }

  const datos: HistorialEntrenamientoResponse =
    await respuesta.json()

  if (!Array.isArray(datos.datos)) {
    throw new Error(
      'Respuesta del historial de entrenamiento inválida'
    )
  }

  return datos
}


/* ==========================================
   COMPARACIÓN DE MODELOS MLP V1 VS MLP V2
========================================== */

export interface MetricasComparacion {
  modelo: string
  mae_kWh: number
  mse_kWh2: number
  rmse_kWh: number
  r2: number | null
}

export interface ComparacionModelosResponse {
  conjunto: string
  registros: number
  comparables: boolean
  modelos: MetricasComparacion[]
  mejor_modelo_mae: string
}

export async function obtenerComparacionModelos(
  signal?: AbortSignal
): Promise<ComparacionModelosResponse> {

  const respuesta = await fetch(
    `${API_URL}/api/dashboard/model-comparison`,
    {
      signal,
      cache: 'no-store'
    }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error al comparar modelos: ${respuesta.status}`
    )
  }

  const datos: ComparacionModelosResponse =
    await respuesta.json()

  if (
    !datos.comparables ||
    !Array.isArray(datos.modelos) ||
    datos.modelos.length !== 2
  ) {
    throw new Error(
      'Los modelos no tienen datos comparables'
    )
  }

  return datos
}


/* ==========================================
   ANÁLISIS DE ERRORES Y RESIDUOS MLP V2
========================================== */

// Estadísticas generales del error
export interface EstadisticasErrores {
  mae_kWh: number
  rmse_kWh: number
  sesgo_kWh: number
  error_maximo_kWh: number
  percentil_95_kWh: number
}

// Resultado individual de cada registro
export interface RegistroError {
  registro: number
  real_kWh: number
  predicho_kWh: number
  residuo_kWh: number
  error_absoluto_kWh: number
}

// Distribución de los residuos
export interface IntervaloResiduo {
  centro: number
  frecuencia: number
  limite_inferior: number
  limite_superior: number
}

// Respuesta completa del backend
export interface AnalisisErroresResponse {
  modelo: string
  conjunto: string
  registros: number
  estadisticas: EstadisticasErrores
  datos: RegistroError[]
  histograma: IntervaloResiduo[]
}

// Consultar análisis desde FastAPI
export async function obtenerAnalisisErrores(
  signal?: AbortSignal
): Promise<AnalisisErroresResponse> {

  const respuesta = await fetch(
    `${API_URL}/api/dashboard/error-analysis`,
    {
      signal,
      cache: 'no-store'
    }
  )

  if (!respuesta.ok) {
    throw new Error(
      `Error al cargar análisis de errores: ${respuesta.status}`
    )
  }

  const datos: AnalisisErroresResponse =
    await respuesta.json()

  if (
    !datos.estadisticas ||
    !Array.isArray(datos.datos) ||
    !Array.isArray(datos.histograma)
  ) {
    throw new Error(
      'La respuesta del análisis de errores no es válida'
    )
  }

  return datos
}

