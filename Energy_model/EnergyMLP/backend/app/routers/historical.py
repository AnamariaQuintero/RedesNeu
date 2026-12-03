
# backend/app/routers/historical.py

import numpy as np

from fastapi import APIRouter, HTTPException, Request

from app.services.historical_service import (
    cargar_datos_prueba
)

router = APIRouter(
    prefix="/api",
    tags=["Histórico energético"]
)



@router.get("/historical-sample")
def obtener_muestra(
    request: Request,
    hours: int = 24
):
    # Permitir únicamente ventanas de 24 o 48 horas
    if hours not in (24, 48):
        raise HTTPException(
            status_code=422,
            detail="Solo se permiten 24 o 48 horas"
        )


    servicio = request.app.state.modelo_v2

    if servicio is None:
        raise HTTPException(
            status_code=503,
            detail="MLP V2 no disponible"
        )

    # Obtener registros reales
    prueba = cargar_datos_prueba()
    muestra = prueba.iloc[:hours].copy()

    # Respetar las 25 variables y su orden
    entradas = muestra[servicio.variables]

    # Normalizar como en Google Colab
    entradas_norm = servicio.scaler.transform(
        entradas
    ).astype(np.float32)

    # Generar predicciones
    predicciones = servicio.modelo.predict(
        entradas_norm,
        verbose=0
    ).flatten()

    # Preparar información para React
    datos = []

    for i, (fecha, fila) in enumerate(
        muestra.iterrows()
    ):
        datos.append({
            "fecha": (
                fecha
                + __import__("pandas").Timedelta(hours=1)
            ).isoformat(),

            "realKwh": float(fila["objetivo_kWh"]),

            "predichoKwh": float(predicciones[i]),

            "consumoActualKwh": float(
                fila["consumo_kWh"]
            ),

            "temperatura": float(
                fila["temperatura"]
            ),

            "humedad": float(
                fila["humedad"]
            )
        })

    return {
        "modelo": "MLP_V2",
        "origen": "Conjunto de prueba",
        "unidad": "kWh",
        "total": len(datos),
        "datos": datos
    }
