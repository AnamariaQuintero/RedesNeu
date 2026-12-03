
# backend/app/services/model_service.py

import json
from pathlib import Path

import joblib
from tensorflow import keras


class ModeloMLPV2:

    def __init__(self):
        # Localización de los archivos del modelo
        carpeta = (
            Path(__file__).resolve().parents[2]
            / "artifacts"
            / "MLP_V2"
        )

        ruta_modelo = carpeta / "modelo_mlp_v2.keras"
        ruta_scaler = carpeta / "normalizador_X_v2.joblib"
        ruta_config = carpeta / "configuracion_v2.json"

        # Verificar existencia de archivos
        for ruta in [ruta_modelo, ruta_scaler, ruta_config]:
            if not ruta.is_file():
                raise FileNotFoundError(
                    f"No se encontró: {ruta}"
                )

        # Cargar configuración
        with open(ruta_config, "r", encoding="utf-8") as f:
            self.configuracion = json.load(f)

        self.variables = self.configuracion.get(
            "columnas_entrada"
        )

        if not isinstance(self.variables, list):
            raise ValueError(
                "La configuración no contiene columnas_entrada"
            )

        if len(self.variables) != 25:
            raise ValueError(
                f"Se esperaban 25 variables, "
                f"pero se encontraron {len(self.variables)}"
            )

        # Cargar normalizador
        # Utilizar solo archivos joblib propios y confiables
        self.scaler = joblib.load(ruta_scaler)

        # Cargar red neuronal para inferencia
        
        # Reconstruir exactamente la arquitectura de la MLP V2
        reg = keras.regularizers.l2(1e-5)

        self.modelo = keras.Sequential([
            keras.Input(shape=(25,)),

            keras.layers.Dense(
                64,
                activation="relu",
                kernel_regularizer=reg
            ),
            keras.layers.Dropout(0.10),

            keras.layers.Dense(
                32,
                activation="relu",
                kernel_regularizer=reg
            ),
            keras.layers.Dropout(0.10),

            keras.layers.Dense(
                16,
                activation="relu",
                kernel_regularizer=reg
            ),

            keras.layers.Dense(
                1,
                activation="linear"
            )
        ], name="MLP_V2")

        # Preferir el archivo independiente de pesos, si existe
        ruta_pesos = carpeta / "pesos_mlp_v2.weights.h5"

        if ruta_pesos.is_file():
            self.modelo.load_weights(str(ruta_pesos))
            print("Pesos cargados desde .weights.h5")
        else:
            # Leer solamente los pesos del archivo .keras
            self.modelo.load_weights(str(ruta_modelo))
            print("Pesos cargados desde .keras")

        print("Arquitectura MLP V2 reconstruida correctamente")


        # Verificar compatibilidad
        entradas_modelo = self.modelo.input_shape[-1]
        entradas_scaler = self.scaler.n_features_in_

        if entradas_modelo != len(self.variables):
            raise ValueError(
                "Las entradas de la MLP no coinciden "
                "con la configuración."
            )

        if entradas_scaler != len(self.variables):
            raise ValueError(
                "El normalizador no coincide "
                "con las 25 variables."
            )

        # Comprobar el orden de las variables si está disponible
        if hasattr(self.scaler, "feature_names_in_"):
            if list(self.scaler.feature_names_in_) != self.variables:
                raise ValueError(
                    "El orden de variables no coincide "
                    "con el normalizador."
                )

        print("MLP V2 cargada correctamente")
        print("Variables de entrada:", len(self.variables))
        print("Parámetros:", self.modelo.count_params())
