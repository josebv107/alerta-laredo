import { Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Flame,
  Wind,
  CloudRain,
  MessageSquareText,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDateTime } from '../lib/formatters';

function getObservationIcon(tipo) {
  if (tipo === 'Quema visible') return Flame;
  if (tipo === 'Humo denso') return Wind;
  return CloudRain;
}

export default function ReportCard({ reporte }) {
  const TypeIcon = getObservationIcon(reporte.tipo_observacion);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md">
      <div>
        {/* Cabecera: código y estado */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to={`/consultar?codigo=${encodeURIComponent(reporte.codigo)}`}
            className="font-mono text-sm font-bold text-[#15803d] hover:underline"
          >
            {reporte.codigo}
          </Link>
          <StatusBadge estado={reporte.estado} />
        </div>

        {/* Metadatos: sector, fecha, tipo */}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 font-medium text-slate-800">
            <MapPin className="h-3.5 w-3.5 text-[#15803d]" />
            {reporte.sector}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formatDateTime(reporte.fecha_evento)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
            <TypeIcon className="h-3.5 w-3.5 text-amber-600" />
            {reporte.tipo_observacion}
          </span>
        </div>

        {/* Descripción + miniatura */}
        <div className="mt-3 flex items-start gap-3">
          <p className="flex-1 text-sm leading-relaxed text-slate-700">
            {reporte.descripcion}
          </p>
          {reporte.foto_url && (
            <a
              href={reporte.foto_url}
              target="_blank"
              rel="noreferrer"
              title="Ver fotografía completa"
              className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
            >
              <img
                src={reporte.foto_url}
                alt={`Evidencia comunitaria ${reporte.codigo}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
              />
              <span className="absolute right-1 bottom-1 rounded bg-slate-900/70 p-0.5 text-white">
                <ImageIcon className="h-3 w-3" />
              </span>
            </a>
          )}
        </div>

        {/* Nota de moderación si existe */}
        {reporte.nota_moderacion && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-600">
            <div className="flex items-start gap-1.5">
              <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <div>
                <span className="font-semibold text-slate-700">
                  Nota de moderación:{' '}
                </span>
                {reporte.nota_moderacion}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Enlace a detalle */}
      <div className="mt-3 flex justify-end border-t border-slate-100 pt-2.5">
        <Link
          to={`/consultar?codigo=${encodeURIComponent(reporte.codigo)}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803d] hover:text-emerald-900"
        >
          Ver seguimiento
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
