
# backend/app/routers/eda.py

import numpy as np

from fastapi import APIRouter, HTTPException

from app.services.historical_service import (
    cargar_datos_prueba
)

router = APIRouter(
    prefix="/api/eda",
    tags=["Análisis Exploratorio"]
)


@router.get("/overview")
def obtener_resumen_eda():

    # Cargar los registros horarios completos
    df = cargar_datos_prueba(incluir_todos=True)

    # Trabajar con consumo energético en kWh
    serie = df["consumo_kWh"].astype(float)

    # Eliminar posibles valores no finitos
    serie = serie.replace(
        [np.inf, -np.inf], np.nan
    ).dropna()

    if serie.empty:
        raise HTTPException(
            status_code=500,
            detail="No existen datos válidos para el EDA"
        )

    # 1. Estadísticas descriptivas
    resumen = {
        "registros": int(len(serie)),
        "promedio_kWh": round(
            float(serie.mean()), 4
        ),
        "mediana_kWh": round(
            float(serie.median()), 4
        ),
        "minimo_kWh": round(
            float(serie.min()), 4
        ),
        "maximo_kWh": round(
            float(serie.max()), 4
        ),
        "desviacion_kWh": round(
            float(serie.std()), 4
        ),
        "percentil_95_kWh": round(
            float(serie.quantile(0.95)), 4
        ),
        "energia_total_kWh": round(
            float(serie.sum()), 4
        )
    }

    # 2. Promedio de consumo por hora del día
    consumo_por_hora = []

    for hora in range(24):

        valores = serie[serie.index.hour == hora]

        consumo_por_hora.append({
            "hora": f"{hora:02d}:00",
            "promedio_kWh": round(
                float(valores.mean()), 4
            ) if not valores.empty else None,
            "registros": int(len(valores))
        })

    # 3. Distribución de consumo (histograma)
    frecuencias, limites = np.histogram(
        serie.to_numpy(),
        bins=16
    )

    distribucion = []

    for i, frecuencia in enumerate(frecuencias):

        distribucion.append({
            "rango": (
                f"{limites[i]:.2f} - "
                f"{limites[i + 1]:.2f}"
            ),
            "limite_inferior": round(
                float(limites[i]), 4
            ),
            "limite_superior": round(
                float(limites[i + 1]), 4
            ),
            "frecuencia": int(frecuencia)
        })

    # 4. Promedio según día de la semana
    nombres_dias = [
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado",
        "Domingo"
    ]

    consumo_por_dia = []

    for dia in range(7):

        valores = serie[
            serie.index.dayofweek == dia
        ]

        consumo_por_dia.append({
            "dia": nombres_dias[dia],
            "promedio_kWh": round(
                float(valores.mean()), 4
            ) if not valores.empty else None,
            "registros": int(len(valores))
        })

    return {
        "dataset": "HomeC.csv",
        "origen": "Registros horarios con variables completas",
        "unidad": "kWh",
        "fecha_inicio": serie.index.min().isoformat(),
        "fecha_fin": serie.index.max().isoformat(),
        "resumen": resumen,
        "consumo_por_hora": consumo_por_hora,
        "distribucion": distribucion,
        "consumo_por_dia": consumo_por_dia
    }
