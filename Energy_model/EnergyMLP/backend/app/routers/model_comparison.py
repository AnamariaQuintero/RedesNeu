
from pathlib import Path

import numpy as np
import pandas as pd

from fastapi import APIRouter, HTTPException


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Comparación MLP V1 vs MLP V2"]
)

# Ubicación de los archivos reales
BACKEND = Path(__file__).resolve().parents[2]

ARCHIVO_V1 = (
    BACKEND / "artifacts" / "MLP_V1"
    / "predicciones_prueba_mlp.csv"
)

ARCHIVO_V2 = (
    BACKEND / "artifacts" / "MLP_V2"
    / "predicciones_prueba_v2.csv"
)


def calcular_metricas(reales, predicciones):

    errores = reales - predicciones

    mae = np.mean(np.abs(errores))
    mse = np.mean(errores ** 2)
    rmse = np.sqrt(mse)

    suma_residuos = np.sum(errores ** 2)
    suma_total = np.sum(
        (reales - np.mean(reales)) ** 2
    )

    r2 = (
        1 - suma_residuos / suma_total
        if suma_total > 0
        else None
    )

    return {
        "mae_kWh": round(float(mae), 6),
        "mse_kWh2": round(float(mse), 6),
        "rmse_kWh": round(float(rmse), 6),
        "r2": round(float(r2), 6) if r2 is not None else None
    }


@router.get("/model-comparison")
def comparar_modelos():

    # Comprobar que existan ambos CSV
    for archivo in [ARCHIVO_V1, ARCHIVO_V2]:
        if not archivo.exists():
            raise HTTPException(
                status_code=404,
                detail=f"No se encontró: {archivo.name}"
            )

    try:
        v1 = pd.read_csv(ARCHIVO_V1)
        v2 = pd.read_csv(ARCHIVO_V2)

        # Verificar columnas necesarias
        columnas_v1 = [
            "fecha_predicha_estimada",
            "Consumo_real_kWh",
            "Prediccion_MLP_kWh"
        ]

        columnas_v2 = [
            "fecha_predicha_estimada",
            "consumo_real_kWh",
            "MLP_V2_kWh"
        ]

        for columna in columnas_v1:
            if columna not in v1.columns:
                raise ValueError(
                    f"Falta columna V1: {columna}"
                )

        for columna in columnas_v2:
            if columna not in v2.columns:
                raise ValueError(
                    f"Falta columna V2: {columna}"
                )

        # Verificar cantidad de registros
        if len(v1) != len(v2) or len(v1) < 2:
            raise ValueError(
                "Los conjuntos de prueba tienen "
                "cantidades incompatibles"
            )

        # Comprobar mismas fechas y orden
        fechas_v1 = pd.to_datetime(
            v1["fecha_predicha_estimada"],
            utc=True
        )

        fechas_v2 = pd.to_datetime(
            v2["fecha_predicha_estimada"],
            utc=True
        )

        if not fechas_v1.equals(fechas_v2):
            raise ValueError(
                "Los modelos no comparten las "
                "mismas fechas y orden"
            )

        # Valores reales de los dos modelos
        reales_v1 = v1[
            "Consumo_real_kWh"
        ].to_numpy(dtype=float)

        reales_v2 = v2[
            "consumo_real_kWh"
        ].to_numpy(dtype=float)

        predicciones_v1 = v1[
            "Prediccion_MLP_kWh"
        ].to_numpy(dtype=float)

        predicciones_v2 = v2[
            "MLP_V2_kWh"
        ].to_numpy(dtype=float)

        # Evitar cálculos con datos inválidos
        for valores in [
            reales_v1,
            reales_v2,
            predicciones_v1,
            predicciones_v2
        ]:
            if not np.isfinite(valores).all():
                raise ValueError(
                    "Los CSV contienen valores no válidos"
                )

        # Verificar que los consumos reales coincidan
        if not np.allclose(
            reales_v1,
            reales_v2,
            rtol=0,
            atol=1e-6
        ):
            raise ValueError(
                "Los consumos reales de V1 y V2 "
                "no coinciden"
            )

        # Calcular métricas reales
        metricas_v1 = calcular_metricas(
            reales_v1,
            predicciones_v1
        )

        metricas_v2 = calcular_metricas(
            reales_v2,
            predicciones_v2
        )

        # Menor MAE significa menor error
        mejor_mae = (
            "MLP V1"
            if metricas_v1["mae_kWh"]
               <= metricas_v2["mae_kWh"]
            else "MLP V2"
        )

        return {
            "conjunto": "prueba",
            "registros": len(v1),
            "comparables": True,
            "modelos": [
                {
                    "modelo": "MLP V1",
                    **metricas_v1
                },
                {
                    "modelo": "MLP V2",
                    **metricas_v2
                }
            ],
            "mejor_modelo_mae": mejor_mae
        }

    except (ValueError, KeyError) as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )
