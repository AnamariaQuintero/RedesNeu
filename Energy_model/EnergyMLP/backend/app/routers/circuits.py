
# backend/app/routers/circuits.py

import math
import pandas as pd

from fastapi import APIRouter, HTTPException

from app.services.historical_service import cargar_datos_prueba

router = APIRouter(
    prefix="/api",
    tags=["Circuitos eléctricos"]
)

# Nombres de las columnas procesadas
CIRCUITOS = {
    "Lavavajillas": "lavavajillas_sumakw",
    "Calefacción 1": "calefaccion_1_sumakw",
    "Calefacción 2": "calefaccion_2_sumakw",
    "Oficina": "oficina_sumakw",
    "Refrigerador": "refrigerador_sumakw",
    "Bodega de vinos": "bodega_vinos_sumakw",
    "Garaje": "garaje_sumakw",
    "Cocina 12": "cocina_12_sumakw",
    "Cocina 14": "cocina_14_sumakw",
    "Cocina 38": "cocina_38_sumakw",
    "Granero": "granero_sumakw",
    "Pozo": "pozo_sumakw",
    "Microondas": "microondas_sumakw",
    "Sala": "sala_sumakw"
}


@router.get("/circuits")
def obtener_circuitos(hours: int = 48):

    if hours not in (24, 48):
        raise HTTPException(
            status_code=422,
            detail="Solo se permiten 24 o 48 horas"
        )

    # Usar la misma muestra del gráfico principal
    prueba = cargar_datos_prueba()
    muestra = prueba.iloc[:hours]

    # Última hora de entrada de la muestra
    ultimo = muestra.iloc[-1]
    fecha_entrada = muestra.index[-1]

    datos = []

    for nombre, columna in CIRCUITOS.items():

        # Suma de potencias minuto a minuto / 60
        consumo = float(ultimo[columna]) / 60

        if math.isfinite(consumo) and consumo >= 0:
            datos.append({
                "nombre": nombre,
                "consumoKwh": round(consumo, 6)
            })

    # Ordenar por mayor consumo
    datos.sort(
        key=lambda item: item["consumoKwh"],
        reverse=True
    )

    return {
        "origen": "Conjunto de prueba",
        "unidad": "kWh",
        "ventana_horas": hours,
        "fecha_consumo": fecha_entrada.isoformat(),
        "fecha_prediccion": (
            fecha_entrada + pd.Timedelta(hours=1)
        ).isoformat(),
        "total_circuitos": len(datos),
        "datos": datos[:6]
    }
