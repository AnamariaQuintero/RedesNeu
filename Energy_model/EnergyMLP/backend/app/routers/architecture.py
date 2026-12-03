
# backend/app/routers/architecture.py

from fastapi import APIRouter, HTTPException, Request

router = APIRouter(
    prefix="/api/model",
    tags=["Arquitectura y Entrenamiento"]
)


@router.get("/architecture")
def obtener_arquitectura(request: Request):

    # Recuperar la MLP V2 cargada al iniciar FastAPI
    servicio = request.app.state.modelo_v2

    if servicio is None:
        raise HTTPException(
            status_code=503,
            detail="El modelo MLP V2 no está disponible"
        )

    modelo = servicio.modelo
    variables = servicio.variables
    normalizador = servicio.scaler

    capas = []

    # Leer directamente las capas del modelo Keras
    for indice, capa in enumerate(modelo.layers):

        tipo = capa.__class__.__name__

        unidades = getattr(
            capa, "units", None
        )

        activacion = getattr(
            getattr(capa, "activation", None),
            "__name__",
            None
        )

        tasa_dropout = getattr(
            capa, "rate", None
        )

        capas.append({
            "indice": indice + 1,
            "nombre": capa.name,
            "tipo": tipo,
            "unidades": (
                int(unidades)
                if unidades is not None
                else None
            ),
            "activacion": activacion,
            "parametros": int(capa.count_params()),
            "dropout": (
                float(tasa_dropout)
                if tasa_dropout is not None
                else None
            )
        })

    # Identificar las capas densas
    capas_densas = [
        capa for capa in capas
        if capa["tipo"] == "Dense"
    ]

    # Consultar dimensiones del normalizador
    entradas_normalizador = getattr(
        normalizador,
        "n_features_in_",
        None
    )

    # Verificar que la entrada sea compatible
    if (
        entradas_normalizador is not None
        and entradas_normalizador != len(variables)
    ):
        raise HTTPException(
            status_code=500,
            detail="El normalizador no coincide con las variables"
        )

    return {
        "modelo": "MLP_V2",
        "framework": "TensorFlow / Keras",
        "tipo_problema": "Regresión",
        "objetivo": "Consumo eléctrico de la siguiente hora",
        "unidad_salida": "kWh",

        "total_variables": len(variables),
        "variables_entrada": variables,

        "total_capas": len(capas),
        "total_capas_densas": len(capas_densas),

        "arquitectura_densa": [
            len(variables),
            *[
                capa["unidades"]
                for capa in capas_densas
            ]
        ],

        "parametros_totales": int(
            modelo.count_params()
        ),

        "normalizador": (
            normalizador.__class__.__name__
        ),

        "capas": capas
    }
