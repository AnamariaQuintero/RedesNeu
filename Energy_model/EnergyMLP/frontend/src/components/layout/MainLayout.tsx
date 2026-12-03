
import { useState } from 'react'
import { Outlet } from 'react-router'

import Sidebar from './Sidebar'
import Header from './Header'

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-[#0F172A]">

      {/* Menú lateral */}
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />

      {/* Área principal de la aplicación */}
      <div
        className={`
          min-h-screen
          transition-all duration-300
          ${collapsed ? 'lg:ml-20' : 'lg:ml-64'}
        `}
      >
        {/* Encabezado superior */}
        <Header />

        {/* Contenido dinámico de cada página */}
        <main className="p-6 lg:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  )
}
