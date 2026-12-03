
# backend/app/routers/history.py

from fastapi import APIRouter, Query

from app.services.history_service import (
    listar_simulaciones
)

router = APIRouter(
    prefix="/api",
    tags=["Historial y Logs"]
)


@router.get("/history")
def obtener_historial(
    limit: int = Query(
        default=50,
        ge=1,
        le=200
    )
):

    simulaciones = listar_simulaciones(limit)

    return {
        "origen": "SQLite local",
        "total": len(simulaciones),
        "datos": simulaciones
    }
