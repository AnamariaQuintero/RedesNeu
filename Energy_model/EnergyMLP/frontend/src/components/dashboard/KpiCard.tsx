
import type { LucideIcon } from 'lucide-react'

type Accent = 'emerald' | 'amber' | 'cyan' | 'rose'

interface KpiCardProps {
  title: string
  value: string | number | null
  unit: string
  description: string
  icon: LucideIcon
  accent?: Accent
}

const accentStyles: Record<Accent, string> = {
  emerald: 'bg-emerald-500/10 text-emerald-400',
  amber: 'bg-amber-500/10 text-amber-400',
  cyan: 'bg-cyan-500/10 text-cyan-400',
  rose: 'bg-rose-500/10 text-rose-400',
}

export default function KpiCard({
  title,
  value,
  unit,
  description,
  icon: Icon,
  accent = 'emerald',
}: KpiCardProps) {
  return (
    <article
      className="
        rounded-2xl border border-slate-800
        bg-slate-800/50 p-5
        transition-all duration-300
        hover:-translate-y-1
        hover:border-slate-700
        hover:shadow-xl
      "
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        <div
          className={`rounded-xl p-3 ${accentStyles[accent]}`}
        >
          <Icon size={21} />
        </div>
      </div>

      <div className="mt-5 flex items-baseline gap-2">
        <h2 className="text-3xl font-bold tracking-tight text-white">
          {value === null ? '—' : value}
        </h2>

        <span className="text-sm text-slate-400">
          {unit}
        </span>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        {description}
      </p>
    </article>
  )
}
