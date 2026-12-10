import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  RefreshCw,
  AlertCircle,
  FileText,
  SearchX,
  RotateCcw,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import LaredoMap from '../components/LaredoMap';
import FilterBar from '../components/FilterBar';
import ReportCard from '../components/ReportCard';
import SupabaseWarning from '../components/SupabaseWarning';

const INITIAL_FILTERS = {
  sector: '',
  estado: '',
  fechaDesde: '',
  fechaHasta: '',
};

export default function HomePage() {
  const navigate = useNavigate();
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [quickCode, setQuickCode] = useState('');

  async function fetchReportes() {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error: fetchError } = await supabase
        .from('reportes')
        .select('*')
        .order('fecha_evento', { ascending: false });

      if (fetchError) throw fetchError;
      setReportes(data || []);
    } catch (err) {
      console.error('Error cargando reportes:', err);
      setError(
        'No se pudieron cargar los reportes comunitarios. Verifica tu conexión a internet o la configuración de Supabase.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReportes();
  }, []);

  const filteredReportes = useMemo(() => {
    return reportes.filter((r) => {
      if (filters.sector && r.sector !== filters.sector) return false;
      if (filters.estado && r.estado !== filters.estado) return false;

      if (filters.fechaDesde) {
        const desde = new Date(`${filters.fechaDesde}T00:00:00`);
        if (new Date(r.fecha_evento) < desde) return false;
      }

      if (filters.fechaHasta) {
        const hasta = new Date(`${filters.fechaHasta}T23:59:59.999`);
        if (new Date(r.fecha_evento) > hasta) return false;
      }

      return true;
    });
  }, [reportes, filters]);

  function handleQuickSearch(e) {
    e.preventDefault();
    const cleaned = quickCode.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/consultar?codigo=${encodeURIComponent(cleaned)}`);
  }

  return (
    <div className="space-y-6">
      {/* Encabezado principal y acciones rápidas */}
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-900 via-[#15803d] to-emerald-700 p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium tracking-wide text-emerald-50">
              Distrito de Laredo · Trujillo, Perú
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
              Registro y Monitoreo Comunitario de Quemas de Caña
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-emerald-50/90">
              Centralizamos observaciones ciudadanas sobre quemas visibles, humo
              denso y caída de ceniza («broza») para visibilizar la problemática
              local y orientar hacia los canales oficiales de denuncia.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col lg:min-w-[230px]">
            <Link
              to="/registrar"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#15803d] shadow-xs transition-colors hover:bg-emerald-50"
            >
              <PlusCircle className="h-5 w-5" />
              Registrar reporte
            </Link>

            <form onSubmit={handleQuickSearch} className="flex gap-1.5">
              <input
                type="text"
                value={quickCode}
                onChange={(e) => setQuickCode(e.target.value)}
                placeholder="Código (ej. LRD-2026-A4F9)"
                aria-label="Buscar por código de seguimiento"
                className="w-full rounded-xl border border-white/25 bg-white/10 px-3 py-2.5 text-xs text-white placeholder:text-emerald-100/80 focus:border-white focus:bg-white/15 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Consultar código"
                className="inline-flex items-center justify-center rounded-xl bg-emerald-950/50 px-3 py-2.5 text-white transition-colors hover:bg-emerald-950/75"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {!isSupabaseConfigured && <SupabaseWarning />}

      {/* Barra de filtros combinados (sincronizada con mapa y tarjetas) */}
      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        filteredCount={filteredReportes.length}
        totalCount={reportes.length}
      />

      {/* Mapa interactivo Leaflet */}
      <LaredoMap reportes={filteredReportes} />

      {/* Listado de reportes en tarjetas */}
      <section aria-label="Listado de reportes comunitarios" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <FileText className="h-5 w-5 text-[#15803d]" />
            Historial de reportes ciudadanos
          </h2>
          <button
            type="button"
            onClick={fetchReportes}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div className="flex-1">
              <p className="font-semibold">Error de conexión</p>
              <p className="mt-0.5">{error}</p>
            </div>
            <button
              type="button"
              onClick={fetchReportes}
              className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-200"
            >
              Reintentar
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="h-4 w-32 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-48 rounded bg-slate-100" />
                <div className="mt-4 h-12 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : filteredReportes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <SearchX className="h-6 w-6" />
            </div>
            <p className="mt-3 text-base font-bold text-slate-800">
              {filters.sector
                ? `No hay reportes registrados en «${filters.sector}» con estos filtros`
                : 'No encontramos coincidencias para los filtros seleccionados'}
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
              {reportes.length === 0
                ? 'Aún no se han registrado observaciones comunitarias. Puedes ser el primero en reportar un avistamiento.'
                : 'Esto significa que no existen reportes comunitarios que coincidan con la combinación de sector, estado o fechas elegida.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {(filters.sector ||
                filters.estado ||
                filters.fechaDesde ||
                filters.fechaHasta) && (
                <button
                  type="button"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803d] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Limpiar filtros y ver todos ({reportes.length})
                </button>
              )}
              <Link
                to="/registrar"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <PlusCircle className="h-3.5 w-3.5 text-[#15803d]" />
                Registrar un reporte
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredReportes.map((reporte) => (
              <ReportCard key={reporte.id} reporte={reporte} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
