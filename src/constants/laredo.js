export const LAREDO_CENTER = [-8.0897, -78.96];
export const LAREDO_DEFAULT_ZOOM = 13;

export const SECTORES_LAREDO = [
  {
    nombre: 'Casco Urbano / Cercado de Laredo',
    lat: -8.0897,
    lng: -78.96,
  },
  {
    nombre: 'Los Héroes',
    lat: -8.0845,
    lng: -78.953,
  },
  {
    nombre: 'Barraza / Trapiche Alto',
    lat: -8.098,
    lng: -78.978,
  },
  {
    nombre: 'Santo Domingo',
    lat: -8.105,
    lng: -78.942,
  },
  {
    nombre: 'Conache',
    lat: -8.12,
    lng: -78.93,
  },
  {
    nombre: 'Galindo',
    lat: -8.065,
    lng: -78.925,
  },
  {
    nombre: 'Otro sector de Laredo',
    lat: -8.0897,
    lng: -78.96,
  },
];

export const TIPOS_OBSERVACION = [
  'Quema visible',
  'Humo denso',
  'Caída de ceniza / broza',
];

export const ESTADOS_REPORTE = [
  'Recibido',
  'En revisión interna',
  'Publicado (reporte ciudadano)',
  'Descartado / No concluyente',
];

export const ESTADO_META = {
  Recibido: {
    label: 'Recibido',
    shortLabel: 'Recibido',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    mapColor: '#d97706',
    mapFillColor: '#f59e0b',
    description:
      'El reporte ciudadano fue registrado correctamente en la plataforma y queda pendiente de revisión interna.',
  },
  'En revisión interna': {
    label: 'En revisión interna',
    shortLabel: 'En revisión',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    dotClass: 'bg-blue-600',
    mapColor: '#1d4ed8',
    mapFillColor: '#3b82f6',
    description:
      'El equipo moderador está revisando la consistencia interna del reporte (sector, fecha, descripción y posibles duplicados).',
  },
  'Publicado (reporte ciudadano)': {
    label: 'Publicado (reporte ciudadano)',
    shortLabel: 'Publicado',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-700',
    mapColor: '#15803d',
    mapFillColor: '#16a34a',
    description:
      'Reporte con consistencia interna revisada para consulta pública comunitaria. No constituye constatación oficial ni atribución legal.',
  },
  'Descartado / No concluyente': {
    label: 'Descartado / No concluyente',
    shortLabel: 'Descartado',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
    mapColor: '#dc2626',
    mapFillColor: '#f87171',
    description:
      'Registro marcado como duplicado, incompleto o no concluyente. Se conserva en el historial para transparencia comunitaria.',
  },
};

export function getSectorByName(nombre) {
  return (
    SECTORES_LAREDO.find((s) => s.nombre === nombre) ||
    SECTORES_LAREDO[SECTORES_LAREDO.length - 1]
  );
}
