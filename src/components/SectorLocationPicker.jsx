import { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Circle,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { RotateCcw, Crosshair } from 'lucide-react';
import {
  LAREDO_DEFAULT_ZOOM,
  SECTORES_LAREDO,
} from '../constants/laredo';

// Sectores con referencia geográfica propia (excluye "Otro sector de Laredo" para no duplicar el centro)
const REFERENCE_SECTORS = SECTORES_LAREDO.filter(
  (s) => s.nombre !== 'Otro sector de Laredo'
);

/**
 * Redondea coordenadas a 3 decimales (~110 m) para proteger la privacidad
 * y evitar almacenar la dirección exacta de una vivienda.
 */
function generalizeCoord(value) {
  return Math.round(value * 1000) / 1000;
}

/**
 * Encuentra el sector predefinido más cercano a un punto (lat, lng).
 */
export function findNearestSector(lat, lng) {
  let closest = REFERENCE_SECTORS[0];
  let minDistSq = Infinity;

  for (const s of REFERENCE_SECTORS) {
    const dLat = lat - s.lat;
    const dLng = lng - s.lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < minDistSq) {
      minDistSq = distSq;
      closest = s;
    }
  }

  // ~0.018 grados equivale aprox. a ~2 km; si está más lejos, se clasifica como "Otro sector de Laredo"
  const approxKm = Math.sqrt(minDistSq) * 111;
  if (approxKm > 2.0) {
    return 'Otro sector de Laredo';
  }
  return closest.nombre;
}

function MapViewportSync({ center }) {
  const map = useMap();

  useEffect(() => {
    map.flyTo(center, Math.max(map.getZoom(), LAREDO_DEFAULT_ZOOM), {
      duration: 0.6,
    });
  }, [center, map]);

  return null;
}

function MapClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      const lat = generalizeCoord(e.latlng.lat);
      const lng = generalizeCoord(e.latlng.lng);
      onPick(lat, lng);
    },
  });
  return null;
}

export default function SectorLocationPicker({
  sectorName,
  lat,
  lng,
  isCustomPosition,
  onPickLocation,
  onResetToSector,
}) {
  return (
    <div className="mt-2.5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
          <Crosshair className="h-3.5 w-3.5 text-[#15803d]" />
          {isCustomPosition
            ? `Zona aproximada marcada manualmente (${sectorName})`
            : `Vista previa del sector: ${sectorName}`}
        </span>

        {isCustomPosition && (
          <button
            type="button"
            onClick={onResetToSector}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-100"
          >
            <RotateCcw className="h-3 w-3" />
            Centrar en sector
          </button>
        )}
      </div>

      <div className="h-60 w-full sm:h-68">
        <MapContainer
          center={[lat, lng]}
          zoom={LAREDO_DEFAULT_ZOOM}
          scrollWheelZoom={false}
          className="h-full w-full cursor-crosshair"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapViewportSync center={[lat, lng]} />
          <MapClickHandler onPick={onPickLocation} />

          {/* Guías visuales discretas de los sectores de Laredo para orientar al vecino */}
          {REFERENCE_SECTORS.map((refSector) => {
            const isSelectedRef =
              !isCustomPosition && refSector.nombre === sectorName;
            if (isSelectedRef) return null;

            return (
              <Circle
                key={refSector.nombre}
                center={[refSector.lat, refSector.lng]}
                radius={220}
                pathOptions={{
                  color: '#64748b',
                  fillColor: '#94a3b8',
                  fillOpacity: 0.14,
                  weight: 1,
                  dashArray: '4 4',
                }}
                eventHandlers={{
                  click: (e) => {
                    e.originalEvent.stopPropagation();
                    onPickLocation(refSector.lat, refSector.lng, refSector.nombre);
                  },
                }}
              >
                <Tooltip direction="top" opacity={0.9}>
                  <span className="text-xs font-medium">{refSector.nombre}</span>
                </Tooltip>
              </Circle>
            );
          })}

          {/* Zona aproximada seleccionada (radio 400 m) */}
          <Circle
            center={[lat, lng]}
            radius={400}
            pathOptions={{
              color: '#15803d',
              fillColor: '#16a34a',
              fillOpacity: 0.28,
              weight: 2.5,
            }}
          >
            <Tooltip permanent direction="top" offset={[0, -10]}>
              <span className="text-xs font-semibold text-[#15803d]">
                {isCustomPosition ? 'Ubicación aproximada elegida' : sectorName}
              </span>
            </Tooltip>
          </Circle>
        </MapContainer>
      </div>

      <div className="border-t border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
        Si no conoces el nombre del sector, <strong>toca cualquier punto del mapa</strong>{' '}
        para marcar la zona aproximada (radio 400 m). Para proteger tu
        privacidad, las coordenadas se generalizan y no se guarda tu domicilio
        exacto.
      </div>
    </div>
  );
}
