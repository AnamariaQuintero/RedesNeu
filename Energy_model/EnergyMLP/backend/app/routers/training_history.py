
# backend/app/routers/training_history.py

from pathlib import Path

import pandas as pd
from fastapi import APIRouter, HTTPException

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Entrenamiento MLP V2"]
)

RUTA_CSV = (
    Path(__file__).resolve().parents[2]
    / "artifacts"
    / "MLP_V2"
    / "historial_entrenamiento_v2.csv"
)


@router.get("/training-history")
def obtener_historial_entrenamiento():

    if not RUTA_CSV.exists():
        raise HTTPException(
            status_code=404,
            detail="No se encontró el historial de entrenamiento"
        )

    # Leer el historial real exportado desde Colab
    df = pd.read_csv(RUTA_CSV)

    # Normalizar nombres de columnas
    df.columns = df.columns.str.strip()

    if not {"loss", "val_loss"}.issubset(df.columns):
        raise HTTPException(
            status_code=500,
            detail=f"Columnas disponibles: {df.columns.tolist()}"
        )

    # Verificar que las pérdidas sean numéricas
    loss = pd.to_numeric(df["loss"], errors="coerce")
    val_loss = pd.to_numeric(df["val_loss"], errors="coerce")

    if loss.isna().any() or val_loss.isna().any():
        raise HTTPException(
            status_code=500,
            detail="El historial contiene pérdidas no válidas"
        )

    datos = []

    for i in range(len(df)):
        datos.append({
            "epoca": i + 1,
            "loss": float(loss.iloc[i]),
            "val_loss": float(val_loss.iloc[i])
        })

    return {
        "modelo": "MLP_V2",
        "origen": "Google Colab",
        "total_epocas": len(datos),
        "datos": datos
    }
