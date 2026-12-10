const THREE_HOURS_MS = 3 * 60 * 60 * 1000;

/**
 * Detecta posibles duplicados: 2 o más reportes en el mismo sector
 * dentro de una ventana de ±3 horas en su fecha_evento.
 * Devuelve un Map<reporteId, string[]> con los códigos coincidentes.
 */
export function detectPossibleDuplicates(reportes, windowMs = THREE_HOURS_MS) {
  const duplicateMap = new Map();

  for (let i = 0; i < reportes.length; i += 1) {
    const current = reportes[i];
    const currentTime = new Date(current.fecha_evento).getTime();
    if (Number.isNaN(currentTime)) continue;

    const matches = [];

    for (let j = 0; j < reportes.length; j += 1) {
      if (i === j) continue;
      const other = reportes[j];
      if (other.sector !== current.sector) continue;

      const otherTime = new Date(other.fecha_evento).getTime();
      if (Number.isNaN(otherTime)) continue;

      if (Math.abs(currentTime - otherTime) <= windowMs) {
        matches.push(other.codigo);
      }
    }

    if (matches.length > 0) {
      duplicateMap.set(current.id, matches.sort());
    }
  }

  return duplicateMap;
}
