import {
  ExternalLink,
  Building2,
  ShieldCheck,
  HeartPulse,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';

const PREVENTIVE_MEASURES = [
  'Cierra puertas y ventanas mientras persista el humo o la caída de ceniza («broza»). Si es posible, coloca paños húmedos en rendijas.',
  'Evita realizar actividad física intensa o deporte al aire libre durante episodios de humo denso.',
  'Protege especialmente a niños pequeños, adultos mayores, gestantes y personas con asma o afecciones respiratorias.',
  'No te acerques a zonas con fuego activo ni intentes apagar una quema agrícola sin equipamiento ni apoyo especializado.',
  'Al limpiar la ceniza o broza en patios y techos, humedece primero con agua y usa paño o trapeador húmedo en lugar de barrer en seco para no levantar partículas.',
  'Si presentas dificultad para respirar, tos persistente o irritación severa en ojos o garganta, acude al centro de salud más cercano.',
];

export default function OfficialChannelsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Canales Oficiales y Prevención
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Alerta Laredo es una herramienta comunitaria e informativa. Si deseas
          presentar una denuncia ambiental formal con validez administrativa,
          utiliza los siguientes canales oficiales.
        </p>
      </div>

      {/* Recordatorio de límites */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-950 sm:text-sm">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#15803d]" />
        <p>
          <strong>Importante:</strong> Registrar un reporte en Alerta Laredo no
          inicia un procedimiento administrativo ni reemplaza una denuncia
          formal ante las autoridades ambientales o municipales competentes.
        </p>
      </div>

      {/* Tarjetas de canales oficiales */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* 1. OEFA - SINADA */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-[#15803d]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  OEFA – SINADA
                </h2>
                <p className="text-xs text-slate-500">
                  Servicio de Información Nacional y Denuncias Ambientales
                </p>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Canal oficial del Organismo de Evaluación y Fiscalización
              Ambiental (OEFA) para reportar presuntos hechos de contaminación
              ambiental y solicitar la derivación a la Entidad de Fiscalización
              Ambiental (EFA) competente.
            </p>

            <ol className="mt-4 space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-[#15803d]">
                  1
                </span>
                <span>
                  Ingresa al portal oficial del OEFA y selecciona la opción de{' '}
                  <strong>Denuncias Ambientales (SINADA)</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-[#15803d]">
                  2
                </span>
                <span>
                  Elige si deseas registrar tu denuncia con reserva de identidad
                  o sin reserva.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-[#15803d]">
                  3
                </span>
                <span>
                  Describe el lugar, fecha, hora y adjunta fotos o referencias
                  que tengas disponibles. Guarda el número de expediente
                  generado.
                </span>
              </li>
            </ol>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100">
            <a
              href="https://www.gob.pe/oefa"
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803d] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-800"
            >
              Ir al portal oficial de OEFA
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </section>

        {/* 2. Municipalidad Distrital de Laredo */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Municipalidad Distrital de Laredo
                </h2>
                <p className="text-xs text-slate-500">
                  Gerencia de Gestión Ambiental / Mesa de Partes
                </p>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Gobierno local encargado de recibir comunicaciones vecinales,
              coordinar acciones de gestión ambiental en el distrito y canalizar
              alertas locales hacia las instancias competentes.
            </p>

            <ol className="mt-4 space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-700">
                  1
                </span>
                <span>
                  Acércate a la <strong>Mesa de Partes</strong> de la
                  Municipalidad Distrital de Laredo o consulta su mesa de partes
                  digital en su portal institucional.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-700">
                  2
                </span>
                <span>
                  Dirige tu comunicación a la{' '}
                  <strong>Gerencia de Gestión Ambiental</strong> indicando
                  sector, fecha, hora y afectación percibida (humo o caída de
                  broza).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-700">
                  3
                </span>
                <span>
                  Solicita el cargo de recepción o número de expediente para
                  hacer seguimiento formal.
                </span>
              </li>
            </ol>
          </div>

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <strong>Emergencias por incendio cercano a viviendas:</strong>{' '}
            comunícate de inmediato con los Bomberos (<strong>116</strong>) o la
            Policía Nacional (<strong>105</strong>).
          </div>
        </section>
      </div>

      {/* Medidas preventivas ante humo y ceniza */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Medidas preventivas ante humo y caída de ceniza («broza»)
            </h2>
            <p className="text-xs text-slate-500">
              Recomendaciones básicas de autocuidado comunitario
            </p>
          </div>
        </div>

        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PREVENTIVE_MEASURES.map((measure) => (
            <li
              key={measure}
              className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>{measure}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            Estas recomendaciones son orientativas y no sustituyen atención
            médica profesional ni indicaciones de Defensa Civil o autoridades de
            salud.
          </p>
        </div>
      </section>
    </div>
  );
}
