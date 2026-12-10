import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Map,
  PlusCircle,
  Search,
  Megaphone,
  ShieldCheck,
  Leaf,
  Info,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Mapa y Reportes', shortLabel: 'Mapa', icon: Map, end: true },
  {
    to: '/registrar',
    label: 'Registrar',
    shortLabel: 'Registrar',
    icon: PlusCircle,
  },
  {
    to: '/consultar',
    label: 'Consultar Código',
    shortLabel: 'Consultar',
    icon: Search,
  },
  {
    to: '/canales-oficiales',
    label: 'Canales Oficiales',
    shortLabel: 'Canales',
    icon: Megaphone,
  },
];

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
      {/* Header fijo */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#15803d] text-white shadow-sm">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-slate-900">
                Alerta Laredo
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Monitoreo Comunitario · Laredo
              </span>
            </div>
          </Link>

          {/* Navegación escritorio */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-[#15803d]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}

            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `ml-2 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-emerald-300 bg-emerald-50 text-[#15803d]'
                    : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700'
                }`
              }
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </NavLink>
          </nav>

          {/* Acceso discreto Admin en móvil */}
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium md:hidden ${
                isActive
                  ? 'border-emerald-300 bg-emerald-50 text-[#15803d]'
                  : 'border-slate-200 text-slate-500'
              }`
            }
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </NavLink>
        </div>

        {/* Franja informativa de límites del sistema */}
        <div className="border-t border-emerald-100 bg-emerald-50/70 px-4 py-1.5 text-center text-[11px] text-emerald-900 sm:text-xs">
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#15803d]" />
            <span>
              Herramienta informativa comunitaria. No es fiscalización oficial, no
              mide PM2.5 ni atribuye responsabilidad legal.
            </span>
          </span>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 md:py-7 md:pb-10">
        <Outlet />
      </main>

      {/* Footer institucional */}
      <footer className="hidden border-t border-slate-200 bg-white md:block">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong className="text-slate-700">Alerta Laredo</strong> – Registro
            y Monitoreo Comunitario de Quemas de Caña (Distrito de Laredo,
            Trujillo, Perú).
          </p>
          <p>
            No reemplaza denuncias formales ante OEFA–SINADA ni la Municipalidad
            Distrital de Laredo.
          </p>
        </div>
      </footer>

      {/* Navegación inferior fija mobile-first */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden"
        aria-label="Navegación móvil"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map(({ to, shortLabel, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#15803d]' : 'text-slate-500'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{shortLabel}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
