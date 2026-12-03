
# backend/app/routers/simulator.py

import logging
import sqlite3

from app.services.history_service import guardar_simulacion

logger = logging.getLogger(__name__)

import time
import numpy as np
import pandas as pd

from fastapi import APIRouter, HTTPException, Query, Request
from pydantic import BaseModel, Field

from app.services.historical_service import cargar_datos_prueba

router = APIRouter(
    prefix="/api/simulator",
    tags=["Simulador Interactivo"]
)


# Variables asociadas al consumo histórico
VARIABLES_CONSUMO = (
    ["consumo_kWh"]
    + [
        f"consumo_hace_{h}h"
        for h in [1, 2, 3, 6, 12, 24, 48, 168]
    ]
    + [
        f"promedio_{h}h"
        for h in [3, 6, 24, 168]
    ]
    + ["desviacion_24h", "maximo_24h"]
)


class EscenarioEntrada(BaseModel):
    registro: int = Field(default=47, ge=0)

    temperatura: float = Field(
        ge=-100, le=150, allow_inf_nan=False
    )

    humedad: float = Field(
        ge=0, le=1, allow_inf_nan=False
    )

    # 1.0 = consumo original
    # 1.2 = aumento del 20 %
    # 0.8 = reducción del 20 %
    factor_consumo: float = Field(
        default=1.0,
        ge=0.7,
        le=1.3,
        allow_inf_nan=False
    )


def obtener_registro(request: Request, registro: int):

    servicio = request.app.state.modelo_v2

    if servicio is None:
        raise HTTPException(
            status_code=503,
            detail="MLP V2 no disponible"
        )

    prueba = cargar_datos_prueba()

    if registro >= len(prueba) or registro < 0:
        raise HTTPException(
            status_code=422,
            detail="Registro fuera del conjunto de prueba"
        )

    fila = prueba.iloc[registro]
    fecha = prueba.index[registro]

    variables = {
        nombre: float(fila[nombre])
        for nombre in servicio.variables
    }

    return servicio, fila, fecha, variables


# Obtener registro histórico original
@router.get("/baseline")
def obtener_escenario_base(
    request: Request,
    registro: int = Query(default=47, ge=0)
):

    servicio, fila, fecha, variables = obtener_registro(
        request, registro
    )

    return {
        "modelo": "MLP_V2",
        "origen": "Conjunto de prueba",
        "registro": registro,
        "total_registros": len(cargar_datos_prueba()),
        "fecha_entrada": fecha.isoformat(),
        "fecha_prediccion": (
            fecha + pd.Timedelta(hours=1)
        ).isoformat(),
        "temperatura": variables["temperatura"],
        "humedad": variables["humedad"],
        "consumo_actual_kWh": variables["consumo_kWh"],
        "consumo_real_siguiente_hora_kWh": float(
            fila["objetivo_kWh"]
        ),
        "total_variables": len(variables),
        "variables": variables
    }


# Ejecutar simulación de escenarios
@router.post("/predict")
def simular_escenario(
    datos: EscenarioEntrada,
    request: Request
):

    servicio, fila, fecha, originales = obtener_registro(
        request, datos.registro
    )

    # Copiar las 25 variables originales
    escenario = originales.copy()

    # Modificar las condiciones meteorológicas
    escenario["temperatura"] = datos.temperatura
    escenario["humedad"] = datos.humedad

    # Verificar las variables históricas
    faltantes = [
        variable
        for variable in VARIABLES_CONSUMO
        if variable not in escenario
    ]

    if faltantes:
        raise HTTPException(
            status_code=500,
            detail=f"Variables no disponibles: {faltantes}"
        )

    # Escalar coherentemente el consumo histórico
    for variable in VARIABLES_CONSUMO:
        escenario[variable] = (
            originales[variable] * datos.factor_consumo
        )

    # Preparar escenario original y modificado
    entradas = pd.DataFrame(
        [originales, escenario],
        columns=servicio.variables
    )

    inicio = time.perf_counter()

    # Normalizar utilizando el scaler de Colab
    entradas_norm = servicio.scaler.transform(
        entradas
    ).astype(np.float32)

    # Ejecutar ambas predicciones
    predicciones = servicio.modelo.predict(
        entradas_norm,
        verbose=0
    ).flatten()

    if not np.isfinite(predicciones).all():
        raise HTTPException(
            status_code=500,
            detail="La MLP produjo valores no válidos"
        )

    original = float(predicciones[0])
    modificada = float(predicciones[1])

    diferencia = modificada - original

    tiempo_ms = (
        time.perf_counter() - inicio
    ) * 1000

    resultado = {
        "modelo": "MLP_V2",
        "registro": datos.registro,
        "fecha_prediccion": (
            fecha + pd.Timedelta(hours=1)
        ).isoformat(),
        "unidad": "kWh",
        "prediccion_original_kWh": round(original, 5),
        "prediccion_escenario_kWh": round(modificada, 5),
        "diferencia_kWh": round(diferencia, 5),
        "factor_consumo": datos.factor_consumo,
        "variacion_consumo_pct": round(
            (datos.factor_consumo - 1) * 100, 2
        ),
        "consumo_actual_original_kWh": originales["consumo_kWh"],
        "consumo_actual_escenario_kWh": escenario["consumo_kWh"],
        "temperatura_original": originales["temperatura"],
        "temperatura_modificada": datos.temperatura,
        "humedad_original": originales["humedad"],
        "humedad_modificada": datos.humedad,
        "tiempo_inferencia_ms": round(tiempo_ms, 2)
    }
    try:
        historial_id = guardar_simulacion(resultado)

        resultado["historial_id"] = historial_id
        resultado["historial_guardado"] = True

    except (sqlite3.Error, OSError):
        logger.exception(
            "No se pudo guardar la simulación"
        )

        resultado["historial_id"] = None
        resultado["historial_guardado"] = False

    return resultado

