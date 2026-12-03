
from pathlib import Path

import numpy as np
import pandas as pd

from fastapi import APIRouter, HTTPException


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Análisis de errores MLP V2"]
)

BACKEND = Path(__file__).resolve().parents[2]

ARCHIVO_PREDICCIONES = (
    BACKEND
    / "artifacts"
    / "MLP_V2"
    / "predicciones_prueba_v2.csv"
)


@router.get("/error-analysis")
def analizar_errores():

    # 1. Verificar el archivo
    if not ARCHIVO_PREDICCIONES.exists():
        raise HTTPException(
            status_code=404,
            detail="No se encontró predicciones_prueba_v2.csv"
        )

    try:
        # 2. Cargar las predicciones reales de Colab
        df = pd.read_csv(ARCHIVO_PREDICCIONES)
        df.columns = df.columns.str.strip()

        columnas = [
            "consumo_real_kWh",
            "MLP_V2_kWh"
        ]

        for columna in columnas:
            if columna not in df.columns:
                raise ValueError(
                    f"Falta la columna: {columna}"
                )

        if df.empty:
            raise ValueError(
                "El archivo de predicciones está vacío"
            )

        # 3. Obtener consumo real y predicción
        reales = pd.to_numeric(
            df["consumo_real_kWh"],
            errors="coerce"
        ).to_numpy(dtype=float)

        predicciones = pd.to_numeric(
            df["MLP_V2_kWh"],
            errors="coerce"
        ).to_numpy(dtype=float)

        if (
            not np.isfinite(reales).all()
            or not np.isfinite(predicciones).all()
        ):
            raise ValueError(
                "Existen valores inválidos en las predicciones"
            )

        # 4. Calcular residuos y errores absolutos
        residuos = reales - predicciones
        errores_absolutos = np.abs(residuos)

        # 5. Calcular estadísticas
        mae = float(np.mean(errores_absolutos))
        rmse = float(np.sqrt(np.mean(residuos ** 2)))
        sesgo = float(np.mean(residuos))

        error_maximo = float(
            np.max(errores_absolutos)
        )

        percentil_95 = float(
            np.percentile(errores_absolutos, 95)
        )

        # 6. Crear distribución de residuos
        frecuencias, limites = np.histogram(
            residuos,
            bins=20
        )

        histograma = []

        for i in range(len(frecuencias)):
            inferior = float(limites[i])
            superior = float(limites[i + 1])

            histograma.append({
                "centro": round(
                    (inferior + superior) / 2, 6
                ),
                "frecuencia": int(frecuencias[i]),
                "limite_inferior": round(inferior, 6),
                "limite_superior": round(superior, 6)
            })

        # 7. Crear los registros para las gráficas
        datos = []

        for i in range(len(df)):
            datos.append({
                "registro": i + 1,
                "real_kWh": round(float(reales[i]), 6),
                "predicho_kWh": round(
                    float(predicciones[i]), 6
                ),
                "residuo_kWh": round(
                    float(residuos[i]), 6
                ),
                "error_absoluto_kWh": round(
                    float(errores_absolutos[i]), 6
                )
            })

        # 8. Responder a React
        return {
            "modelo": "MLP V2",
            "conjunto": "prueba",
            "registros": len(df),
            "estadisticas": {
                "mae_kWh": round(mae, 6),
                "rmse_kWh": round(rmse, 6),
                "sesgo_kWh": round(sesgo, 6),
                "error_maximo_kWh": round(
                    error_maximo, 6
                ),
                "percentil_95_kWh": round(
                    percentil_95, 6
                )
            },
            "datos": datos,
            "histograma": histograma
        }

    except (ValueError, KeyError) as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )
