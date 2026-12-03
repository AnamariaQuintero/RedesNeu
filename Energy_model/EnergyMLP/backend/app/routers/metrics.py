
# backend/app/routers/metrics.py

from functools import lru_cache

import numpy as np

from fastapi import APIRouter, HTTPException, Request
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

from app.services.historical_service import cargar_datos_prueba

router = APIRouter(
    prefix="/api",
    tags=["Métricas del modelo"]
)


@lru_cache(maxsize=1)
def calcular_metricas(servicio):

    # Cargar los 1.256 registros de prueba
    prueba = cargar_datos_prueba()

    # Preparar entradas en el orden del entrenamiento
    X = prueba[servicio.variables]

    # Normalizar con el scaler original
    X_norm = servicio.scaler.transform(
        X
    ).astype(np.float32)

    # Generar predicciones
    y_pred = servicio.modelo.predict(
        X_norm,
        verbose=0
    ).flatten()

    y_real = prueba["objetivo_kWh"].to_numpy()

    # Calcular métricas
    mse = mean_squared_error(y_real, y_pred)
    mae = mean_absolute_error(y_real, y_pred)
    rmse = np.sqrt(mse)
    r2 = r2_score(y_real, y_pred)

    return {
        "modelo": "MLP_V2",
        "registros": len(prueba),
        "periodo": "Conjunto de prueba",
        "mae_kWh": round(float(mae), 6),
        "mse_kWh2": round(float(mse), 6),
        "rmse_kWh": round(float(rmse), 6),
        "r2": round(float(r2), 6)
    }


@router.get("/metrics")
def obtener_metricas(request: Request):

    servicio = request.app.state.modelo_v2

    if servicio is None:
        raise HTTPException(
            status_code=503,
            detail="MLP V2 no disponible"
        )

    return calcular_metricas(servicio)
