
# backend/app/routers/prediction.py

import time
import numpy as np
import pandas as pd

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

router = APIRouter(prefix="/api", tags=["Predicciones"])


# Estructura de entrada
class PrediccionEntrada(BaseModel):
    variables: dict[str, float]


# Consultar las variables que necesita la MLP
@router.get("/model/variables")
def obtener_variables(request: Request):

    servicio = request.app.state.modelo_v2

    if servicio is None:
        raise HTTPException(
            status_code=503,
            detail="La MLP V2 no está cargada"
        )

    return {
        "modelo": "MLP_V2",
        "total_variables": len(servicio.variables),
        "variables": servicio.variables
    }


# Generar predicción de la siguiente hora
@router.post("/predict")
def predecir(datos: PrediccionEntrada, request: Request):

    servicio = request.app.state.modelo_v2

    if servicio is None:
        raise HTTPException(
            status_code=503,
            detail="La MLP V2 no está disponible"
        )

    # Validar las 25 variables
    esperadas = set(servicio.variables)
    recibidas = set(datos.variables)

    faltantes = sorted(esperadas - recibidas)
    adicionales = sorted(recibidas - esperadas)

    if faltantes or adicionales:
        raise HTTPException(
            status_code=422,
            detail={
                "faltantes": faltantes,
                "adicionales": adicionales
            }
        )

    # Respetar el orden original del entrenamiento
    entrada = pd.DataFrame(
        [[datos.variables[v] for v in servicio.variables]],
        columns=servicio.variables
    )

    if not np.isfinite(entrada.to_numpy()).all():
        raise HTTPException(
            status_code=422,
            detail="Las variables deben ser valores finitos"
        )

    inicio = time.perf_counter()

    # Aplicar el normalizador entrenado
    entrada_normalizada = servicio.scaler.transform(
        entrada
    ).astype("float32")

    # Ejecutar inferencia
    prediccion = servicio.modelo.predict(
        entrada_normalizada,
        verbose=0
    )

    consumo_estimado = float(prediccion[0][0])

    tiempo_ms = (
        time.perf_counter() - inicio
    ) * 1000

    return {
        "modelo": "MLP_V2",
        "prediccion_kWh": round(consumo_estimado, 5),
        "horizonte": "Siguiente hora",
        "tiempo_inferencia_ms": round(tiempo_ms, 2)
    }
