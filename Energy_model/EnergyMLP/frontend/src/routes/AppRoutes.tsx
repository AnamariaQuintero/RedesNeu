
import { Routes, Route, Navigate } from 'react-router'
import MainLayout from '../components/layout/MainLayout'
import DashboardPage from '../pages/DashboardPage'
import SimulatorPage from '../pages/SimulatorPage'
import EDAPage from '../pages/EDAPage'
import ArchitecturePage from '../pages/ArchitecturePage'
import HistoryPage from '../pages/HistoryPage'

// Componente temporal para los módulos

function ModuloTemporal({ titulo }: { titulo: string }) {
  return (
    <section
      aria-label={titulo}
      className="
        rounded-2xl border border-slate-800
        bg-slate-800/30 p-8
      "
    >
      <p className="text-lg font-medium text-slate-300">
        Módulo en construcción
      </p>

      <p className="mt-2 text-sm text-slate-500">
        Aquí incorporaremos los componentes,
        gráficas y funcionalidades de este módulo.
      </p>
    </section>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>

        <Route
            path="/dashboard"
            element={<DashboardPage />}
        />

        <Route
          path="/simulador"
          element={<SimulatorPage />}
        />

        <Route
          path="/explorador"
          element={<EDAPage />}
        />
          
        <Route
          path="/entrenamiento"
          element={<ArchitecturePage />}
        />

        <Route
          path="/historial"
          element={<HistoryPage />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />

      </Route>
    </Routes>
  )
}
