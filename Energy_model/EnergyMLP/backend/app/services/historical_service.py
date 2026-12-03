
# backend/app/services/historical_service.py

from functools import lru_cache
from pathlib import Path

import numpy as np
import pandas as pd


@lru_cache(maxsize=2)
def cargar_datos_prueba(incluir_todos: bool = False):

    ruta = (
        Path(__file__).resolve().parents[2]
        / "data"
        / "HomeC.csv"
    )

    if not ruta.is_file():
        raise FileNotFoundError(f"No se encontró: {ruta}")

    # 1. Cargar dataset original
    original = pd.read_csv(ruta, low_memory=False)

    if original.shape != (503911, 32):
        raise ValueError(
            f"Dimensiones inesperadas: {original.shape}"
        )

    # 2. Repetir limpieza de la V2
    df = original.copy()

    df["time"] = pd.to_numeric(
        df["time"], errors="coerce"
    )
    df["cloudCover"] = pd.to_numeric(
        df["cloudCover"], errors="coerce"
    )

    df = df.dropna().copy()

    if len(df) != 503852:
        raise ValueError("La limpieza no coincide con V2")

    # Eliminar columnas redundantes
    df = df.drop(columns=[
        "House overall [kW]",
        "Solar [kW]"
    ])

    df["time"] = df["time"].astype("int64")
    df = df.sort_values("time").reset_index(drop=True)

    # 3. Reconstruir fechas estimadas
    tiempo_inicial = int(
        pd.to_numeric(
            original["time"], errors="coerce"
        ).dropna().iloc[0]
    )

    fecha_inicial = pd.to_datetime(
        tiempo_inicial, unit="s", utc=True
    )

    df["fecha_estimada"] = (
        fecha_inicial
        + pd.to_timedelta(
            df["time"] - tiempo_inicial, unit="m"
        )
    )

    # 4. Convertir mediciones a consumo horario
    horario = (
        df.set_index("fecha_estimada")
        .sort_index()
        .resample("h")
        .agg(
            registros=("use [kW]", "size"),
            suma_kw=("use [kW]", "sum"),
            temperatura=("temperature", "mean"),
            humedad=("humidity", "mean"),
            presion=("pressure", "mean"),
            viento=("windSpeed", "mean"),
            sensacion_termica=(
                "apparentTemperature", "mean"
            ),


            nubosidad=("cloudCover", "mean"),
            # Consumo registrado por circuitos
            lavavajillas_sumakw=("Dishwasher [kW]", "sum"),
            calefaccion_1_sumakw=("Furnace 1 [kW]", "sum"),
            calefaccion_2_sumakw=("Furnace 2 [kW]", "sum"),
            oficina_sumakw=("Home office [kW]", "sum"),
            refrigerador_sumakw=("Fridge [kW]", "sum"),
            bodega_vinos_sumakw=("Wine cellar [kW]", "sum"),
            garaje_sumakw=("Garage door [kW]", "sum"),
            cocina_12_sumakw=("Kitchen 12 [kW]", "sum"),
            cocina_14_sumakw=("Kitchen 14 [kW]", "sum"),
            cocina_38_sumakw=("Kitchen 38 [kW]", "sum"),
            granero_sumakw=("Barn [kW]", "sum"),
            pozo_sumakw=("Well [kW]", "sum"),
            microondas_sumakw=("Microwave [kW]", "sum"),
            sala_sumakw=("Living room [kW]", "sum")
            
        )
    )

    horario = horario.loc[
        horario["registros"] == 60
    ].copy()

    horario["consumo_kWh"] = horario["suma_kw"] / 60

    horario = horario.drop(columns=[
        "registros", "suma_kw"
    ])

    horario["objetivo_kWh"] = (
        horario["consumo_kWh"].shift(-1)
    )

    horario = horario.dropna().copy()

    if len(horario) != 8396:
        raise ValueError(
            "Los registros horarios no coinciden con V2"
        )

    # 5. Crear variables históricas
    modelo = horario.copy()

    for h in [1, 2, 3, 6, 12, 24, 48, 168]:
        modelo[f"consumo_hace_{h}h"] = (
            modelo["consumo_kWh"].shift(h)
        )

    for h in [3, 6, 24, 168]:
        modelo[f"promedio_{h}h"] = (
            modelo["consumo_kWh"].rolling(h).mean()
        )

    modelo["desviacion_24h"] = (
        modelo["consumo_kWh"].rolling(24).std()
    )

    modelo["maximo_24h"] = (
        modelo["consumo_kWh"].rolling(24).max()
    )

    # 6. Variables temporales
    hora = modelo.index.hour
    dia = modelo.index.dayofweek

    modelo["hora_sin"] = np.sin(2*np.pi*hora/24)
    modelo["hora_cos"] = np.cos(2*np.pi*hora/24)

    modelo["dia_sin"] = np.sin(2*np.pi*dia/7)
    modelo["dia_cos"] = np.cos(2*np.pi*dia/7)

    modelo = modelo.dropna().copy()

    if len(modelo) != 8228:
        raise ValueError(
            "Las características no coinciden con V2"
        )

    # 7. Conservar el mismo periodo de prueba
    indice_v1 = horario.index[24:]
    inicio_test = indice_v1[
        int(len(indice_v1) * 0.85)
    ]

    prueba = modelo.loc[
        modelo.index >= inicio_test
    ].copy()

    if len(prueba) != 1256:
        raise ValueError(
            "El conjunto de prueba no coincide con V2"
        )

    print("Dataset V2 procesado correctamente")
    print("Registros de prueba:", len(prueba))

    if incluir_todos:
        return modelo

    return prueba
