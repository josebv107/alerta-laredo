import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Clock,
  Flame,
  MessageSquareText,
  AlertCircle,
  CheckCircle2,
  Circle,
  XCircle,
  Loader2,
  Megaphone,
  SearchX,
  Map,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, CONFIG_ERROR_MESSAGE } from '../lib/supabase';
import { ESTADO_META } from '../constants/laredo';
import { formatDateTime } from '../lib/formatters';
import StatusBadge from '../components/StatusBadge';
import SupabaseWarning from '../components/SupabaseWarning';

function getTimelineSteps(currentEstado) {
  const isDiscarded = currentEstado === 'Descartado / No concluyente';
  const order = [
    'Recibido',
    'En revisión interna',
    isDiscarded
      ? 'Descartado / No concluyente'
      : 'Publicado (reporte ciudadano)',
  ];

  const currentIdx = order.indexOf(currentEstado);

  return order.map((estado, idx) => ({
    estado,
    meta: ESTADO_META[estado],
    completed: idx < currentIdx,
    active: idx === currentIdx,
    isDiscardedStep: estado === 'Descartado / No concluyente',
  }));
}

export default function ConsultPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get('codigo') || '';

  const [codeInput, setCodeInput] = useState(initialCode);
  const [reporte, setReporte] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [notFoundCode, setNotFoundCode] = useState('');
  const [error, setError] = useState('');

  async function lookupCode(rawCode) {
    const cleaned = rawCode.trim().toUpperCase();
    if (!cleaned) return;

    if (!isSupabaseConfigured || !supabase) {
      setError(CONFIG_ERROR_MESSAGE);
      return;
    }

    setLoading(true);
    setError('');
    setNotFoundCode('');
    setSearched(true);
    setReporte(null);

    try {
      const { data, error: queryError } = await supabase
        .from('reportes')
        .select('*')
        .ilike('codigo', cleaned)
        .maybeSingle();

      if (queryError) throw queryError;

      if (!data) {
        setNotFoundCode(cleaned);
      } else {
        setReporte(data);
      }
    } catch (err) {
      console.error('Error consultando código:', err);
      setError(
        'Ocurrió un error de conexión al consultar el código. Verifica tu internet e inténtalo de nuevo.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const urlCode = searchParams.get('codigo');
    if (urlCode) {
      setCodeInput(urlCode);
      lookupCode(urlCode);
    }
  }, [searchParams]);

  function handleSubmit(e) {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) return;
    setSearchParams({ codigo: cleaned });
  }

  const timelineSteps = reporte ? getTimelineSteps(reporte.estado) : [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Consultar reporte por código
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Ingresa el código único generado al registrar tu reporte para ver su
          estado actual y cualquier nota de moderación.
        </p>
      </div>

      {!isSupabaseConfigured && <SupabaseWarning />}

      {/* Buscador */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            placeholder="Ej. LRD-2026-A4F9"
            aria-label="Código de seguimiento"
            className="w-full rounded-xl border border-slate-300 bg-white py-3 pr-3.5 pl-10 font-mono text-sm uppercase focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !codeInput.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803d] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Buscando...
            </>
          ) : (
            'Consultar'
          )}
        </button>
      </form>

      {/* Error de conexión */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Error de conexión</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Mensaje amigable cuando el código no existe */}
      {notFoundCode && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <SearchX className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-slate-900">
            No encontramos un reporte con el código{' '}
            <span className="font-mono text-amber-900">«{notFoundCode}»</span>
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
            Revisa que el código esté completo y con guiones (por ejemplo:{' '}
            <span className="font-mono font-semibold text-slate-800">
              LRD-2026-A4F9
            </span>
            ), sin espacios adicionales.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCodeInput('');
                setNotFoundCode('');
                setSearched(false);
                setSearchParams({});
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803d] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
            >
              <Search className="h-3.5 w-3.5" />
              Intentar con otro código
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Map className="h-3.5 w-3.5 text-[#15803d]" />
              Ver reportes en el mapa
            </Link>
          </div>
        </div>
      )}

      {/* Detalle del reporte encontrado */}
      {reporte && (
        <div className="space-y-5">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-medium text-slate-500">
                  Código de seguimiento
                </span>
                <h2 className="font-mono text-xl font-extrabold text-[#15803d]">
                  {reporte.codigo}
                </h2>
              </div>
              <StatusBadge estado={reporte.estado} />
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-[#15803d]" />
                  Sector aproximado
                </dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {reporte.sector}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  Fecha y hora del avistamiento
                </dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {formatDateTime(reporte.fecha_evento)}
                </dd>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Flame className="h-3.5 w-3.5 text-amber-600" />
                  Tipo de observación
                </dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {reporte.tipo_observacion}
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Descripción registrada
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {reporte.descripcion}
              </p>
            </div>

            {reporte.foto_url && (
              <div className="mt-4">
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Evidencia fotográfica (sin metadatos EXIF)
                </h3>
                <a
                  href={reporte.foto_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 block overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                >
                  <img
                    src={reporte.foto_url}
                    alt={`Fotografía del reporte ${reporte.codigo}`}
                    className="max-h-80 w-full object-contain"
                  />
                </a>
              </div>
            )}

            {reporte.nota_moderacion && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
                <div className="flex items-start gap-2">
                  <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Nota de moderación
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {reporte.nota_moderacion}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </article>

          {/* Línea de tiempo de estados */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h3 className="text-base font-bold text-slate-900">
              Línea de tiempo del estado
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Seguimiento transparente de la revisión interna comunitaria.
            </p>

            <ol className="mt-5 space-y-5">
              {timelineSteps.map((step, index) => {
                const isLast = index === timelineSteps.length - 1;
                return (
                  <li key={step.estado} className="relative flex gap-3.5">
                    {!isLast && (
                      <span
                        className={`absolute top-6 left-[11px] h-full w-0.5 ${
                          step.completed ? 'bg-[#15803d]' : 'bg-slate-200'
                        }`}
                      />
                    )}
                    <div className="relative z-10 mt-0.5 shrink-0 bg-white">
                      {step.isDiscardedStep && step.active ? (
                        <XCircle className="h-6 w-6 text-red-500" />
                      ) : step.completed || step.active ? (
                        <CheckCircle2
                          className={`h-6 w-6 ${
                            step.active ? 'text-[#15803d]' : 'text-emerald-500'
                          }`}
                        />
                      ) : (
                        <Circle className="h-6 w-6 text-slate-300" />
                      )}
                    </div>
                    <div className="pb-1">
                      <p
                        className={`text-sm font-bold ${
                          step.active
                            ? 'text-slate-900'
                            : step.completed
                              ? 'text-slate-700'
                              : 'text-slate-400'
                        }`}
                      >
                        {step.meta.label}
                        {step.active && (
                          <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-[#15803d]">
                            Estado actual
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {step.meta.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <span>¿Necesitas presentar una denuncia ambiental formal?</span>
              <Link
                to="/canales-oficiales"
                className="inline-flex items-center gap-1 font-semibold text-[#15803d] hover:underline"
              >
                <Megaphone className="h-3.5 w-3.5" />
                Ir a Canales Oficiales
              </Link>
            </div>
          </section>
        </div>
      )}

      {!searched && !loading && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
          ¿Aún no tienes un código? Puedes{' '}
          <Link to="/" className="font-semibold text-[#15803d] hover:underline">
            explorar los reportes recientes en el mapa
          </Link>{' '}
          o{' '}
          <Link
            to="/registrar"
            className="font-semibold text-[#15803d] hover:underline"
          >
            registrar uno nuevo
          </Link>
          .
        </div>
      )}
    </div>
  );
}
