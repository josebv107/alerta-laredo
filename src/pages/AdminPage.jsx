import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  LogOut,
  Save,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  MapPin,
  Clock,
  Info,
  Lock,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, CONFIG_ERROR_MESSAGE } from '../lib/supabase';
import { ESTADOS_REPORTE } from '../constants/laredo';
import { detectPossibleDuplicates } from '../lib/duplicates';
import { formatDateTime } from '../lib/formatters';
import StatusBadge from '../components/StatusBadge';
import SupabaseWarning from '../components/SupabaseWarning';

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Formulario de login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Datos de moderación
  const [reportes, setReportes] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [feedbackById, setFeedbackById] = useState({});
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportsError, setReportsError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null);
      setAuthChecking(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchAdminReportes() {
    if (!supabase) return;
    setLoadingReports(true);
    setReportsError('');

    try {
      const { data, error } = await supabase
        .from('reportes')
        .select('*')
        .order('fecha_evento', { ascending: false });

      if (error) throw error;

      const list = data || [];
      setReportes(list);

      const initialDrafts = {};
      list.forEach((r) => {
        initialDrafts[r.id] = {
          estado: r.estado,
          nota_moderacion: r.nota_moderacion || '',
        };
      });
      setDrafts(initialDrafts);
    } catch (err) {
      console.error('Error cargando reportes en admin:', err);
      setReportsError(
        'No se pudieron cargar los reportes. Verifica tu conexión o permisos.'
      );
    } finally {
      setLoadingReports(false);
    }
  }

  useEffect(() => {
    if (session) {
      fetchAdminReportes();
    }
  }, [session]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');

    if (!isSupabaseConfigured || !supabase) {
      setLoginError(CONFIG_ERROR_MESSAGE);
      return;
    }

    setLoginLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setLoginError(
          'Credenciales incorrectas o usuario no autorizado. Verifica correo y contraseña.'
        );
      } else {
        setPassword('');
      }
    } catch {
      setLoginError('Error de conexión al intentar iniciar sesión.');
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setReportes([]);
    setDrafts({});
  }

  function updateDraft(id, field, value) {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  }

  async function handleSaveReport(reporte) {
    if (!supabase) return;
    const draft = drafts[reporte.id];
    if (!draft) return;

    setSavingId(reporte.id);
    setFeedbackById((prev) => ({ ...prev, [reporte.id]: null }));

    try {
      const cleanNote = draft.nota_moderacion.trim() || null;
      const { error } = await supabase
        .from('reportes')
        .update({
          estado: draft.estado,
          nota_moderacion: cleanNote,
        })
        .eq('id', reporte.id);

      if (error) throw error;

      setReportes((prev) =>
        prev.map((item) =>
          item.id === reporte.id
            ? { ...item, estado: draft.estado, nota_moderacion: cleanNote }
            : item
        )
      );

      setFeedbackById((prev) => ({
        ...prev,
        [reporte.id]: { type: 'success', text: 'Cambios guardados.' },
      }));
    } catch (err) {
      console.error('Error actualizando reporte:', err);
      setFeedbackById((prev) => ({
        ...prev,
        [reporte.id]: {
          type: 'error',
          text:
            err.message ||
            'No se pudo actualizar el reporte. Verifica tu sesión.',
        },
      }));
    } finally {
      setSavingId(null);
    }
  }

  // Detección automática de posibles duplicados (mismo sector en ±3 horas)
  const duplicateMap = useMemo(
    () => detectPossibleDuplicates(reportes),
    [reportes]
  );

  // Resumen en tarjetas
  const stats = useMemo(() => {
    const total = reportes.length;
    const recibidos = reportes.filter((r) => r.estado === 'Recibido').length;
    const enRevision = reportes.filter(
      (r) => r.estado === 'En revisión interna'
    ).length;
    const publicados = reportes.filter(
      (r) => r.estado === 'Publicado (reporte ciudadano)'
    ).length;
    const posiblesDuplicados = duplicateMap.size;

    return { total, recibidos, enRevision, publicados, posiblesDuplicados };
  }, [reportes, duplicateMap]);

  if (authChecking) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#15803d]" />
        Verificando sesión...
      </div>
    );
  }

  // Vista de login si no está autenticado
  if (!session) {
    return (
      <div className="mx-auto max-w-md space-y-5 py-4">
        {!isSupabaseConfigured && <SupabaseWarning />}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-[#15803d]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Panel de Moderación
              </h1>
              <p className="text-xs text-slate-500">
                Acceso exclusivo para administradores autenticados
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Correo electrónico
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@alertalaredo.pe"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <p>{loginError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803d] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Ingresando...
                </>
              ) : (
                'Iniciar sesión'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Vista autenticada del panel de moderación
  return (
    <div className="space-y-6">
      {/* Cabecera admin */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#15803d]" />
            <h1 className="text-xl font-bold text-slate-900">
              Panel de Moderación Comunitaria
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Sesión iniciada como{' '}
            <strong className="text-slate-700">{session.user?.email}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchAdminReportes}
            disabled={loadingReports}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingReports ? 'animate-spin' : ''}`}
            />
            Recargar
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* Leyenda fija sobre alcance de "Publicado (reporte ciudadano)" */}
      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/75 p-3.5 text-xs text-emerald-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
        <p>
          <strong>Criterio de moderación:</strong> El estado{' '}
          <strong>«Publicado (reporte ciudadano)»</strong> solo indica que se
          revisó la consistencia interna del reporte (sector, fecha, descripción
          y ausencia de duplicados) y{' '}
          <strong>no constituye constatación oficial</strong> ni atribución de
          responsabilidad legal.
        </p>
      </div>

      {/* Tarjetas resumen */}
      <section
        aria-label="Resumen de reportes"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total reportes</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
          <p className="text-xs font-medium text-amber-800">Recibidos</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-900">
            {stats.recibidos}
          </p>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 shadow-xs">
          <p className="text-xs font-medium text-blue-800">En revisión</p>
          <p className="mt-1 text-2xl font-extrabold text-blue-900">
            {stats.enRevision}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
          <p className="text-xs font-medium text-emerald-800">Publicados</p>
          <p className="mt-1 text-2xl font-extrabold text-[#15803d]">
            {stats.publicados}
          </p>
        </div>
        <div className="col-span-2 rounded-2xl border border-yellow-300 bg-yellow-50 p-4 shadow-xs sm:col-span-1">
          <p className="text-xs font-medium text-yellow-900">
            Posibles duplicados
          </p>
          <p className="mt-1 text-2xl font-extrabold text-yellow-900">
            {stats.posiblesDuplicados}
          </p>
        </div>
      </section>

      {reportsError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <p>{reportsError}</p>
        </div>
      )}

      {/* Listado en tarjetas móviles/responsivas para moderación */}
      {loadingReports ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : reportes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No hay reportes registrados todavía.
        </div>
      ) : (
        <div className="space-y-4">
          {reportes.map((reporte) => {
            const draft = drafts[reporte.id] || {
              estado: reporte.estado,
              nota_moderacion: reporte.nota_moderacion || '',
            };
            const duplicateCodes = duplicateMap.get(reporte.id);
            const feedback = feedbackById[reporte.id];
            const isSaving = savingId === reporte.id;

            return (
              <article
                key={reporte.id}
                className={`rounded-2xl border bg-white p-4 shadow-xs sm:p-5 ${
                  duplicateCodes
                    ? 'border-yellow-400 ring-1 ring-yellow-200'
                    : 'border-slate-200'
                }`}
              >
                {/* Alerta automática de posible duplicado (±3h mismo sector) */}
                {duplicateCodes && (
                  <div className="mb-3 flex items-start gap-2 rounded-xl border border-yellow-300 bg-yellow-50 px-3 py-2.5 text-xs font-semibold text-yellow-950">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow-700" />
                    <div>
                      <span>
                        ⚠️ Posible duplicado (revisión humana requerida)
                      </span>
                      <p className="mt-0.5 font-normal text-yellow-900">
                        Coincide en el mismo sector dentro de una ventana de ±3
                        horas con:{' '}
                        <strong className="font-mono">
                          {duplicateCodes.join(', ')}
                        </strong>
                        . Decide manualmente si mantenerlo o cambiarlo a
                        «Descartado / No concluyente».
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  {/* Información del reporte */}
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-[#15803d]">
                        {reporte.codigo}
                      </span>
                      <StatusBadge estado={reporte.estado} />
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {reporte.tipo_observacion}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                        <MapPin className="h-3.5 w-3.5 text-[#15803d]" />
                        {reporte.sector}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {formatDateTime(reporte.fecha_evento)}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-700">
                      {reporte.descripcion}
                    </p>

                    {reporte.foto_url && (
                      <a
                        href={reporte.foto_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-xs font-semibold text-[#15803d] underline"
                      >
                        Ver fotografía adjunta →
                      </a>
                    )}
                  </div>

                  {/* Controles de moderación */}
                  <div className="w-full space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 lg:w-80 lg:shrink-0">
                    <div>
                      <label
                        htmlFor={`estado-${reporte.id}`}
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Estado del reporte
                      </label>
                      <select
                        id={`estado-${reporte.id}`}
                        value={draft.estado}
                        onChange={(e) =>
                          updateDraft(reporte.id, 'estado', e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                      >
                        {ESTADOS_REPORTE.map((estado) => (
                          <option key={estado} value={estado}>
                            {estado}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`nota-${reporte.id}`}
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Nota breve de moderación (visible al público)
                      </label>
                      <textarea
                        id={`nota-${reporte.id}`}
                        rows={2}
                        value={draft.nota_moderacion}
                        onChange={(e) =>
                          updateDraft(
                            reporte.id,
                            'nota_moderacion',
                            e.target.value
                          )
                        }
                        placeholder="Ej.: Consistencia interna revisada o marcado como posible duplicado de..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSaveReport(reporte)}
                      disabled={isSaving}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#15803d] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Guardando...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          Guardar cambios
                        </>
                      )}
                    </button>

                    {feedback && (
                      <p
                        className={`flex items-center gap-1 text-xs font-medium ${
                          feedback.type === 'success'
                            ? 'text-emerald-700'
                            : 'text-red-600'
                        }`}
                      >
                        {feedback.type === 'success' ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertCircle className="h-3.5 w-3.5" />
                        )}
                        {feedback.text}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
