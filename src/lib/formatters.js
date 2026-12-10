const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Genera un código único de seguimiento con formato LRD-YYYY-XXXX
 */
export function generateTrackingCode() {
  const year = new Date().getFullYear();
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
    suffix += CODE_ALPHABET[idx];
  }
  return `LRD-${year}-${suffix}`;
}

/**
 * Formatea fecha y hora en español (Perú)
 */
export function formatDateTime(isoString) {
  if (!isoString) return 'Sin fecha';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Fecha inválida';

  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Convierte un Date al formato local YYYY-MM-DDTHH:mm para input datetime-local
 */
export function toLocalDateTimeInputValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const min = pad(date.getMinutes());
  return `${y}-${m}-${d}T${h}:${min}`;
}
