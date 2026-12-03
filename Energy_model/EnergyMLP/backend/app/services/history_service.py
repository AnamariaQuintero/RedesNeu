
# backend/app/services/history_service.py

import sqlite3

from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path


# Base de datos local del proyecto
DB_PATH = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "energymlp_history.sqlite3"
)


def conectar_db():

    DB_PATH.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    conexion = sqlite3.connect(
        DB_PATH,
        timeout=10
    )

    conexion.row_factory = sqlite3.Row

    # Crear la tabla automáticamente si no existe
    conexion.execute("""
        CREATE TABLE IF NOT EXISTS simulaciones (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fecha_ejecucion_utc TEXT NOT NULL,
            fecha_prediccion TEXT NOT NULL,
            modelo TEXT NOT NULL,
            registro INTEGER NOT NULL,
            temperatura_original REAL NOT NULL,
            temperatura_modificada REAL NOT NULL,
            humedad_original REAL NOT NULL,
            humedad_modificada REAL NOT NULL,
            factor_consumo REAL NOT NULL,
            prediccion_original_kWh REAL NOT NULL,
            prediccion_escenario_kWh REAL NOT NULL,
            diferencia_kWh REAL NOT NULL,
            tiempo_inferencia_ms REAL NOT NULL
        )
    """)

    conexion.commit()

    return conexion


def guardar_simulacion(resultado: dict) -> int:

    fecha = datetime.now(
        timezone.utc
    ).isoformat(timespec="seconds")

    with closing(conectar_db()) as conexion:

        cursor = conexion.execute("""
            INSERT INTO simulaciones (
                fecha_ejecucion_utc,
                fecha_prediccion,
                modelo,
                registro,
                temperatura_original,
                temperatura_modificada,
                humedad_original,
                humedad_modificada,
                factor_consumo,
                prediccion_original_kWh,
                prediccion_escenario_kWh,
                diferencia_kWh,
                tiempo_inferencia_ms
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            fecha,
            resultado["fecha_prediccion"],
            resultado["modelo"],
            resultado["registro"],
            resultado["temperatura_original"],
            resultado["temperatura_modificada"],
            resultado["humedad_original"],
            resultado["humedad_modificada"],
            resultado["factor_consumo"],
            resultado["prediccion_original_kWh"],
            resultado["prediccion_escenario_kWh"],
            resultado["diferencia_kWh"],
            resultado["tiempo_inferencia_ms"]
        ))

        conexion.commit()

        return int(cursor.lastrowid)


def listar_simulaciones(limite: int = 50):

    with closing(conectar_db()) as conexion:

        filas = conexion.execute("""
            SELECT *
            FROM simulaciones
            ORDER BY id DESC
            LIMIT ?
        """, (limite,)).fetchall()

        return [
            dict(fila)
            for fila in filas
        ]
