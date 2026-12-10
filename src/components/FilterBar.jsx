import { Filter, RotateCcw } from 'lucide-react';
import { SECTORES_LAREDO, ESTADOS_REPORTE } from '../constants/laredo';

export default function FilterBar({
  filters,
  onChange,
  onReset,
  filteredCount,
  totalCount,
}) {
  const hasActiveFilters =
    filters.sector !== '' ||
    filters.estado !== '' ||
    filters.fechaDesde !== '' ||
    filters.fechaHasta !== '';

  return (
    <section
      aria-label="Filtros de reportes"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Filter className="h-4 w-4 text-[#15803d]" />
          <span>Filtrar mapa y reportes</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            Mostrando <strong>{filteredCount}</strong> de{' '}
            <strong>{totalCount}</strong> reportes
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Sector */}
        <div>
          <label
            htmlFor="filtro-sector"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Sector de Laredo
          </label>
          <select
            id="filtro-sector"
            value={filters.sector}
            onChange={(e) => onChange({ ...filters, sector: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
          >
            <option value="">Todos los sectores</option>
            {SECTORES_LAREDO.map((s) => (
              <option key={s.nombre} value={s.nombre}>
                {s.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Estado */}
        <div>
          <label
            htmlFor="filtro-estado"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Estado del reporte
          </label>
          <select
            id="filtro-estado"
            value={filters.estado}
            onChange={(e) => onChange({ ...filters, estado: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
          >
            <option value="">Todos los estados</option>
            {ESTADOS_REPORTE.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </div>

        {/* Fecha desde */}
        <div>
          <label
            htmlFor="filtro-desde"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Fecha desde
          </label>
          <input
            id="filtro-desde"
            type="date"
            value={filters.fechaDesde}
            onChange={(e) =>
              onChange({ ...filters, fechaDesde: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
          />
        </div>

        {/* Fecha hasta */}
        <div>
          <label
            htmlFor="filtro-hasta"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Fecha hasta
          </label>
          <input
            id="filtro-hasta"
            type="date"
            value={filters.fechaHasta}
            onChange={(e) =>
              onChange({ ...filters, fechaHasta: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
          />
        </div>
      </div>
    </section>
  );
}
