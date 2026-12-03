
import { useState } from 'react'
import { NavLink } from 'react-router'
import {
  Zap,
  LayoutDashboard,
  SlidersHorizontal,
  Database,
  BrainCircuit,
  History,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

type SidebarProps = {
  collapsed: boolean
  onToggle: () => void
}

const modulos = [
  {
    nombre: 'Dashboard Principal',
    ruta: '/dashboard',
    icono: LayoutDashboard,
  },
  {
    nombre: 'Simulador Interactivo',
    ruta: '/simulador',
    icono: SlidersHorizontal,
  },
  {
    nombre: 'Explorador de Datos',
    ruta: '/explorador',
    icono: Database,
  },
  {
    nombre: 'Arquitectura y Entrenamiento',
    ruta: '/entrenamiento',
    icono: BrainCircuit,
  },
  {
    nombre: 'Historial y Logs',
    ruta: '/historial',
    icono: History,
  },
]

export default function Sidebar({
  collapsed,
  onToggle,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Menú hamburguesa en móvil */}
      <button
        type="button"
        aria-label="Abrir menú"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-30 rounded-xl
                   border border-slate-700 bg-slate-800
                   p-3 text-white lg:hidden"
      >
        <Menu size={21} />
      </button>

      {/* Fondo oscuro móvil */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          border-r border-slate-800 bg-[#0B1220]
          transition-all duration-300
          w-64
          ${collapsed ? 'lg:w-20' : 'lg:w-64'}
          ${mobileOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="flex h-20 items-center gap-3
                        border-b border-slate-800 px-5">

          <div className="flex h-10 w-10 shrink-0
                          items-center justify-center
                          rounded-xl bg-emerald-500/15
                          text-emerald-400">
            <Zap size={24} />
          </div>

          <div className={collapsed ? 'lg:hidden' : ''}>
            <h1 className="text-base font-bold text-white">
              EnergyMLP
            </h1>
            <p className="text-xs text-slate-400">
              Energy Intelligence
            </p>
          </div>

          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMobileOpen(false)}
            className="ml-auto text-slate-400 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 space-y-2 overflow-y-auto p-3">

          <p className={`px-3 py-3 text-xs font-semibold
                         uppercase tracking-wider text-slate-500
                         ${collapsed ? 'lg:hidden' : ''}`}>
            Navegación
          </p>

          {modulos.map((modulo) => {
            const Icono = modulo.icono

            return (
              <NavLink
                key={modulo.ruta}
                to={modulo.ruta}
                title={modulo.nombre}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }: { isActive: boolean }) => `
                  flex items-center gap-3 rounded-xl
                  px-3 py-3 text-sm font-medium
                  transition-colors
                  ${isActive
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                `}
              >
                <Icono size={20} className="shrink-0" />

                <span className={collapsed ? 'lg:hidden' : ''}>
                  {modulo.nombre}
                </span>
              </NavLink>
            )
          })}
        </nav>

        

        {/* Botón para contraer */}
        <button
          type="button"
          onClick={onToggle}
          className="hidden items-center justify-center
                     border-t border-slate-800 p-4
                     text-slate-400 hover:bg-slate-800
                     hover:text-white lg:flex"
        >
          {collapsed
            ? <ChevronRight size={20} />
            : <ChevronLeft size={20} />
          }
        </button>
      </aside>
    </>
  )
}
