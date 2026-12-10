import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';
import { ShieldAlert } from 'lucide-react';
import {
  LAREDO_CENTER,
  LAREDO_DEFAULT_ZOOM,
  ESTADOS_REPORTE,
  ESTADO_META,
} from '../constants/laredo';
import { formatDateTime } from '../lib/formatters';
import StatusBadge from './StatusBadge';

/**
 * Calcula un ligero desplazamiento determinístico (~120m) cuando varios reportes
 * comparten exactamente el mismo sector para que todos los círculos sean visibles y clicables.
 */
function computeDisplayPositions(reportes) {
  const sectorCounts = new Map();

  return reportes.map((reporte) => {
    const key = `${reporte.lat_aprox.toFixed(4)},${reporte.lng_aprox.toFixed(4)}`;
    const indexInSector = sectorCounts.get(key) || 0;
    sectorCounts.set(key, indexInSector + 1);

    let lat = reporte.lat_aprox;
    let lng = reporte.lng_aprox;

    if (indexInSector > 0) {
      const angle = (indexInSector * 2 * Math.PI) / 6;
      const offsetDeg = 0.0012 * Math.ceil(indexInSector / 6);
      lat += Math.cos(angle) * offsetDeg;
      lng += Math.sin(angle) * offsetDeg;
    }

    return { reporte, position: [lat, lng] };
  });
}

export default function LaredoMap({ reportes }) {
  const items = useMemo(() => computeDisplayPositions(reportes), [reportes]);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Banner discreto sobre privacidad y alcance */}
      <div className="flex items-start gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
        <p>
          Ubicaciones generalizadas por sector (radio aprox. 400 m) para
          proteger la privacidad. Los registros son observaciones comunitarias y
          no mediciones de PM2.5.
        </p>
      </div>

      {/* Contenedor del mapa Leaflet */}
      <div className="h-[360px] w-full sm:h-[430px]">
        <MapContainer
          center={LAREDO_CENTER}
          zoom={LAREDO_DEFAULT_ZOOM}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {items.map(({ reporte, position }) => {
            const meta = ESTADO_META[reporte.estado] || ESTADO_META.Recibido;
            return (
              <Circle
                key={reporte.id}
                center={position}
                radius={400}
                pathOptions={{
                  color: meta.mapColor,
                  fillColor: meta.mapFillColor,
                  fillOpacity: 0.28,
                  weight: 2,
                }}
              >
                <Popup maxWidth={270}>
                  <div className="space-y-1.5 text-xs text-slate-700">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-[#15803d]">
                        {reporte.codigo}
                      </span>
                    </div>
                    <StatusBadge estado={reporte.estado} compact />
                    <p className="pt-1 font-semibold text-slate-900">
                      {reporte.sector}
                    </p>
                    <p className="text-slate-600">
                      <strong>Observación:</strong> {reporte.tipo_observacion}
                    </p>
                    <p className="text-slate-500">
                      {formatDateTime(reporte.fecha_evento)}
                    </p>
                    <div className="pt-1">
                      <Link
                        to={`/consultar?codigo=${encodeURIComponent(
                          reporte.codigo
                        )}`}
                        className="inline-block font-semibold text-[#15803d] hover:underline"
                      >
                        Ver detalle completo →
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Circle>
            );
          })}
        </MapContainer>
      </div>

      {/* Leyenda de colores */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
        <span className="font-semibold text-slate-700">Leyenda:</span>
        {ESTADOS_REPORTE.map((estado) => {
          const meta = ESTADO_META[estado];
          return (
            <span key={estado} className="inline-flex items-center gap-1.5">
              <span
                className="h-3 w-3 rounded-full border"
                style={{
                  backgroundColor: meta.mapFillColor,
                  borderColor: meta.mapColor,
                  opacity: 0.75,
                }}
              />
              <span>{estado}</span>
            </span>
          );
        })}
      </div>
    </section>
  );
}
