import { AlertTriangle } from 'lucide-react';
import { CONFIG_ERROR_MESSAGE } from '../lib/supabase';

export default function SupabaseWarning() {
  return (
    <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-semibold">Conexión con Supabase pendiente</p>
          <p className="mt-1 text-amber-800">{CONFIG_ERROR_MESSAGE}</p>
        </div>
      </div>
    </div>
  );
}
