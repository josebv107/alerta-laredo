import { ESTADO_META } from '../constants/laredo';

export default function StatusBadge({ estado, compact = false }) {
  const meta = ESTADO_META[estado] || ESTADO_META.Recibido;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      } ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`} />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}
