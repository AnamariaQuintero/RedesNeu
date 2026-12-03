
# backend/app/main.py

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.services.model_service import ModeloMLPV2

from app.routers.prediction import router as prediction_router
from app.routers.historical import router as historical_router
from app.routers.metrics import router as metrics_router
from app.routers.circuits import router as circuits_router
from app.routers.simulator import router as simulator_router
from app.routers.eda import router as eda_router
from app.routers.architecture import router as architecture_router
from app.routers.history import router as history_router
from app.routers.training_history import router as training_history_router
from app.routers.model_comparison import router as model_comparison_router
from app.routers.error_analysis import router as error_analysis_router


logger = logging.getLogger(__name__)


# Cargar la MLP una sola vez al iniciar FastAPI
@asynccontextmanager
async def lifespan(app: FastAPI):

    app.state.modelo_v2 = None
    app.state.error_modelo = None

    try:
        app.state.modelo_v2 = ModeloMLPV2()
        print("EnergyMLP: modelo V2 disponible")

    except Exception as error:
        app.state.error_modelo = str(error)
        logger.exception("No se pudo cargar la MLP V2")

    yield

    app.state.modelo_v2 = None


# Crear aplicación
app = FastAPI(
    title="EnergyMLP API",
    description="API de predicción energética residencial",
    version="1.0.0",
    lifespan=lifespan
)

# Registrar las rutas de predicción
app.include_router(prediction_router)
app.include_router(historical_router)
app.include_router(metrics_router)
app.include_router(circuits_router)
app.include_router(simulator_router)
app.include_router(eda_router)
app.include_router(architecture_router)
app.include_router(history_router)
app.include_router(training_history_router)
app.include_router(model_comparison_router)
app.include_router(error_analysis_router)


# Permitir conexiones desde React
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


@app.get("/")
def inicio():
    return {
        "mensaje": "EnergyMLP API funcionando"
    }

@app.get("/api/health")
def verificar_estado():

    modelo_cargado = app.state.modelo_v2 is not None

    return {
        "status": "ok",
        "service": "EnergyMLP API",
        "model_loaded": modelo_cargado,
        "model_name": "MLP_V2" if modelo_cargado else None,
        "error_modelo": app.state.error_modelo,
        "message": (
            "Backend y MLP V2 funcionando"
            if modelo_cargado
            else "Backend activo, modelo no disponible"
        )
    }

