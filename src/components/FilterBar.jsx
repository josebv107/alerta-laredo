import { Filter, RotateCcw, X, CheckCircle2 } from 'lucide-react';
import { SECTORES_LAREDO, ESTADOS_REPORTE } from '../constants/laredo';

export default function FilterBar({
  filters,
  onChange,
  onReset,
  filteredCount,
  totalCount,
}) {
  const activeChips = [];
  if (filters.sector) {
    activeChips.push({
      key: 'sector',
      label: `Sector: ${filters.sector}`,
      clear: () => onChange({ ...filters, sector: '' }),
    });
  }
  if (filters.estado) {
    activeChips.push({
      key: 'estado',
      label: `Estado: ${filters.estado}`,
      clear: () => onChange({ ...filters, estado: '' }),
    });
  }
  if (filters.fechaDesde) {
    activeChips.push({
      key: 'fechaDesde',
      label: `Desde: ${filters.fechaDesde}`,
      clear: () => onChange({ ...filters, fechaDesde: '' }),
    });
  }
  if (filters.fechaHasta) {
    activeChips.push({
      key: 'fechaHasta',
      label: `Hasta: ${filters.fechaHasta}`,
      clear: () => onChange({ ...filters, fechaHasta: '' }),
    });
  }

  const activeCount = activeChips.length;
  const hasActiveFilters = activeCount > 0;

  return (
    <section
      aria-label="Filtros de reportes"
      className={`rounded-2xl border bg-white p-4 shadow-xs transition-colors ${
        hasActiveFilters ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-slate-200'
      }`}
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Filter className="h-4 w-4 text-[#15803d]" />
            <span>Filtrar mapa y reportes</span>
          </div>
          {hasActiveFilters && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-[#15803d]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {activeCount === 1
                ? '1 filtro aplicado'
                : `${activeCount} filtros aplicados`}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            Mostrando <strong>{filteredCount}</strong> de{' '}
            <strong>{totalCount}</strong> reportes
          </span>

          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              hasActiveFilters
                ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                : 'cursor-not-allowed border border-slate-200 bg-slate-50 text-slate-400'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpiar filtros
          </button>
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
            className={`w-full rounded-xl border px-3 py-2 text-sm text-slate-800 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none ${
              filters.sector
                ? 'border-[#15803d] bg-emerald-50/40 font-medium'
                : 'border-slate-300 bg-white'
            }`}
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
            className={`w-full rounded-xl border px-3 py-2 text-sm text-slate-800 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none ${
              filters.estado
                ? 'border-[#15803d] bg-emerald-50/40 font-medium'
                : 'border-slate-300 bg-white'
            }`}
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
            className={`w-full rounded-xl border px-3 py-2 text-sm text-slate-800 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none ${
              filters.fechaDesde
                ? 'border-[#15803d] bg-emerald-50/40 font-medium'
                : 'border-slate-300 bg-white'
            }`}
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
            className={`w-full rounded-xl border px-3 py-2 text-sm text-slate-800 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none ${
              filters.fechaHasta
                ? 'border-[#15803d] bg-emerald-50/40 font-medium'
                : 'border-slate-300 bg-white'
            }`}
          />
        </div>
      </div>

      {/* Chips de filtros activos para quitar individualmente con claridad */}
      {hasActiveFilters && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-[11px] font-medium text-slate-500">
            Activos (se aplican al instante):
          </span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-900 transition-colors hover:bg-emerald-100"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3 text-[#15803d]" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
