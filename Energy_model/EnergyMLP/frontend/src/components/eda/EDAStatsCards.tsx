
import {
  Database,
  Activity,
  Zap,
  ChartNoAxesCombined,
} from 'lucide-react'

import type { EDAResumen } from '../../services/api'

interface Props {
  resumen: EDAResumen
}

export default function EDAStatsCards({ resumen }: Props) {

  const tarjetas = [
    {
      titulo: 'Registros analizados',
      valor: resumen.registros.toLocaleString('es-CO'),
      unidad: '',
      descripcion: 'Registros horarios completos',
      icono: Database,
      color: 'text-emerald-400',
      fondo: 'bg-emerald-500/10',
    },
    {
      titulo: 'Consumo promedio',
      valor: resumen.promedio_kWh.toFixed(3),
      unidad: 'kWh',
      descripcion: 'Promedio de consumo horario',
      icono: Activity,
      color: 'text-cyan-400',
      fondo: 'bg-cyan-500/10',
    },
    {
      titulo: 'Consumo máximo',
      valor: resumen.maximo_kWh.toFixed(3),
      unidad: 'kWh',
      descripcion: 'Mayor consumo horario registrado',
      icono: Zap,
      color: 'text-amber-400',
      fondo: 'bg-amber-500/10',
    },
    {
      titulo: 'Desviación estándar',
      valor: resumen.desviacion_kWh.toFixed(3),
      unidad: 'kWh',
      descripcion: 'Dispersión del consumo horario',
      icono: ChartNoAxesCombined,
      color: 'text-rose-400',
      fondo: 'bg-rose-500/10',
    },
  ]

  return (
    <section className="
      grid grid-cols-1 gap-5
      sm:grid-cols-2 xl:grid-cols-4
    ">
      {tarjetas.map((tarjeta) => {
        const Icono = tarjeta.icono

        return (
          <article
            key={tarjeta.titulo}
            className="
              rounded-2xl border border-slate-800
              bg-slate-800/50 p-6
            "
          >
            <div className="
              flex items-start justify-between gap-3
            ">
              <p className="
                text-sm font-medium text-slate-400
              ">
                {tarjeta.titulo}
              </p>

              <div className={`
                rounded-xl p-3
                ${tarjeta.fondo} ${tarjeta.color}
              `}>
                <Icono size={21} />
              </div>
            </div>

            <div className="
              mt-7 flex flex-wrap items-baseline gap-2
            ">
              <span className="
                text-3xl font-bold text-white
              ">
                {tarjeta.valor}
              </span>

              <span className="text-sm text-slate-400">
                {tarjeta.unidad}
              </span>
            </div>

            <p className="
              mt-3 text-xs text-slate-500
            ">
              {tarjeta.descripcion}
            </p>
          </article>
        )
      })}
    </section>
  )
}

