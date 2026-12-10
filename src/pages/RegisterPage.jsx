import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Copy,
  Check,
  ShieldAlert,
  Lock,
  Trash2,
  AlertCircle,
  Loader2,
  Search,
  MapPin,
} from 'lucide-react';
import {
  SECTORES_LAREDO,
  TIPOS_OBSERVACION,
  getSectorByName,
} from '../constants/laredo';
import { supabase, isSupabaseConfigured, CONFIG_ERROR_MESSAGE } from '../lib/supabase';
import { sanitizeImageForUpload, formatFileSize } from '../lib/imageUtils';
import {
  generateTrackingCode,
  toLocalDateTimeInputValue,
} from '../lib/formatters';
import SupabaseWarning from '../components/SupabaseWarning';
import SectorLocationPicker, {
  findNearestSector,
} from '../components/SectorLocationPicker';

const MAX_DESC_LENGTH = 400;

export default function RegisterPage() {
  const [fechaEvento, setFechaEvento] = useState(() =>
    toLocalDateTimeInputValue(new Date())
  );
  const [sector, setSector] = useState(SECTORES_LAREDO[0].nombre);
  const [coords, setCoords] = useState({
    lat: SECTORES_LAREDO[0].lat,
    lng: SECTORES_LAREDO[0].lng,
  });
  const [isCustomPosition, setIsCustomPosition] = useState(false);
  const [tipoObservacion, setTipoObservacion] = useState(TIPOS_OBSERVACION[0]);
  const [descripcion, setDescripcion] = useState('');
  const [consentimiento, setConsentimiento] = useState(false);

  // Estado de imagen procesada (sin EXIF)
  const [processedImage, setProcessedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [processingImage, setProcessingImage] = useState(false);
  const [imageError, setImageError] = useState('');

  // Envío y confirmación
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdCode, setCreatedCode] = useState('');
  const [copied, setCopied] = useState(false);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    setImageError('');

    if (!file) return;

    setProcessingImage(true);
    try {
      const cleaned = await sanitizeImageForUpload(file);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      const nextPreview = URL.createObjectURL(cleaned.blob);
      setProcessedImage(cleaned);
      setPreviewUrl(nextPreview);
    } catch (err) {
      setImageError(
        err.message || 'No se pudo procesar la fotografía seleccionada.'
      );
      clearSelectedImage();
    } finally {
      setProcessingImage(false);
    }
  }

  function clearSelectedImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setProcessedImage(null);
    setPreviewUrl('');
  }

  async function handleCopyCode() {
    if (!createdCode) return;
    try {
      await navigator.clipboard.writeText(createdCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback silencioso si el navegador restringe clipboard
    }
  }

  function handleSectorChange(nextSectorName) {
    const sectorData = getSectorByName(nextSectorName);
    setSector(sectorData.nombre);
    setCoords({ lat: sectorData.lat, lng: sectorData.lng });
    setIsCustomPosition(false);
  }

  function handlePickLocation(pickedLat, pickedLng, explicitSectorName) {
    if (explicitSectorName) {
      setSector(explicitSectorName);
      setCoords({ lat: pickedLat, lng: pickedLng });
      setIsCustomPosition(false);
      return;
    }

    const nearestSector = findNearestSector(pickedLat, pickedLng);
    setSector(nearestSector);
    setCoords({ lat: pickedLat, lng: pickedLng });
    setIsCustomPosition(true);
  }

  function handleResetToSector() {
    const sectorData = getSectorByName(sector);
    setCoords({ lat: sectorData.lat, lng: sectorData.lng });
    setIsCustomPosition(false);
  }

  function resetForm() {
    setFechaEvento(toLocalDateTimeInputValue(new Date()));
    setSector(SECTORES_LAREDO[0].nombre);
    setCoords({
      lat: SECTORES_LAREDO[0].lat,
      lng: SECTORES_LAREDO[0].lng,
    });
    setIsCustomPosition(false);
    setTipoObservacion(TIPOS_OBSERVACION[0]);
    setDescripcion('');
    setConsentimiento(false);
    clearSelectedImage();
    setImageError('');
    setSubmitError('');
    setCreatedCode('');
    setCopied(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');

    if (!isSupabaseConfigured || !supabase) {
      setSubmitError(CONFIG_ERROR_MESSAGE);
      return;
    }

    const parsedDate = new Date(fechaEvento);
    if (Number.isNaN(parsedDate.getTime())) {
      setSubmitError('Ingresa una fecha y hora válidas.');
      return;
    }

    if (parsedDate.getTime() > Date.now() + 60 * 1000) {
      setSubmitError(
        'La fecha y hora del avistamiento no puede ser futura.'
      );
      return;
    }

    const trimmedDesc = descripcion.trim();
    if (trimmedDesc.length < 5) {
      setSubmitError(
        'Por favor escribe una descripción breve de al menos 5 caracteres.'
      );
      return;
    }

    if (trimmedDesc.length > MAX_DESC_LENGTH) {
      setSubmitError(
        `La descripción no debe superar los ${MAX_DESC_LENGTH} caracteres.`
      );
      return;
    }

    if (!consentimiento) {
      setSubmitError(
        'Debes confirmar la casilla de participación voluntaria y sin datos personales sensibles.'
      );
      return;
    }

    setSubmitting(true);

    try {
      const codigo = generateTrackingCode();
      const sectorData = getSectorByName(sector);
      let fotoUrl = null;

      // 1. Subir imagen ya limpia de metadatos EXIF si existe
      if (processedImage?.blob) {
        const storagePath = `reportes/${codigo.toLowerCase()}-${Date.now()}.jpg`;
        const { error: uploadError } = await supabase.storage
          .from('evidencias')
          .upload(storagePath, processedImage.blob, {
            contentType: 'image/jpeg',
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            `No se pudo subir la fotografía (${uploadError.message}). Verifica que el bucket "evidencias" exista en Supabase.`
          );
        }

        const { data: publicData } = supabase.storage
          .from('evidencias')
          .getPublicUrl(storagePath);

        fotoUrl = publicData?.publicUrl || null;
      }

      // 2. Guardar reporte en base de datos (siempre en estado inicial 'Recibido')
      const { error: insertError } = await supabase.from('reportes').insert({
        codigo,
        fecha_evento: parsedDate.toISOString(),
        sector: sectorData.nombre,
        lat_aprox: coords.lat,
        lng_aprox: coords.lng,
        tipo_observacion: tipoObservacion,
        descripcion: trimmedDesc,
        foto_url: fotoUrl,
        estado: 'Recibido',
      });

      if (insertError) {
        throw new Error(
          `No se pudo guardar el reporte: ${insertError.message}`
        );
      }

      setCreatedCode(codigo);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Error al registrar reporte:', err);
      setSubmitError(
        err.message ||
          'Ocurrió un problema de conexión al registrar tu reporte. Inténtalo nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Pantalla destacada de confirmación tras registrar
  if (createdCode) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-[#15803d]">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            ¡Reporte comunitario registrado!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Guarda este código único para consultar el estado de tu reporte en
            cualquier momento.
          </p>

          <div className="mt-6 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/70 p-5">
            <span className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
              Código de seguimiento
            </span>
            <p className="mt-1 font-mono text-3xl font-extrabold tracking-wide text-[#15803d]">
              {createdCode}
            </p>
            <button
              type="button"
              onClick={handleCopyCode}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803d] px-5 py-3.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-800"
            >
              {copied ? (
                <>
                  <Check className="h-5 w-5" />
                  ¡Código copiado!
                </>
              ) : (
                <>
                  <Copy className="h-5 w-5" />
                  Copiar código
                </>
              )}
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link
              to={`/consultar?codigo=${encodeURIComponent(createdCode)}`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#15803d] transition-colors hover:bg-emerald-100"
            >
              <Search className="h-4 w-4" />
              Consultar este reporte
            </Link>
            <Link
              to="/"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Ver en el mapa
            </Link>
          </div>

          <button
            type="button"
            onClick={resetForm}
            className="mt-4 text-xs font-medium text-slate-500 underline hover:text-slate-700"
          >
            Registrar otro avistamiento
          </button>
        </div>
      </div>
    );
  }

  const maxDateTimeNow = toLocalDateTimeInputValue(new Date());

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Registrar reporte comunitario
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Reporta de forma anónima un avistamiento de quema de caña, humo denso
          o caída de ceniza («broza») en el distrito de Laredo.
        </p>
      </div>

      {!isSupabaseConfigured && <SupabaseWarning />}

      {/* Aviso de privacidad */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
        <p>
          <strong>Privacidad protegida:</strong> No solicitamos tu nombre, DNI,
          correo, teléfono ni dirección exacta. La ubicación se agrupa por
          sector y cualquier fotografía se limpia automáticamente de metadatos
          EXIF (GPS y cámara) antes de enviarse.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      >
        {/* 1. Fecha y hora */}
        <div>
          <label
            htmlFor="fecha-evento"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Fecha y hora del avistamiento *
          </label>
          <input
            id="fecha-evento"
            type="datetime-local"
            required
            max={maxDateTimeNow}
            value={fechaEvento}
            onChange={(e) => setFechaEvento(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
          />
          <p className="mt-1 text-xs text-slate-500">
            No se permiten fechas ni horas futuras.
          </p>
        </div>

        {/* 2. Sector de Laredo */}
        <div>
          <label
            htmlFor="sector-laredo"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            Sector aproximado de Laredo *
          </label>
          <div className="relative">
            <select
              id="sector-laredo"
              required
              value={sector}
              onChange={(e) => handleSectorChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
            >
              {SECTORES_LAREDO.map((s) => (
                <option key={s.nombre} value={s.nombre}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-[#15803d]" />
            Elige un sector de la lista o marca la zona aproximada directamente
            en el mapa.
          </p>

          <SectorLocationPicker
            sectorName={sector}
            lat={coords.lat}
            lng={coords.lng}
            isCustomPosition={isCustomPosition}
            onPickLocation={handlePickLocation}
            onResetToSector={handleResetToSector}
          />
        </div>

        {/* 3. Tipo de observación */}
        <fieldset>
          <legend className="mb-2 block text-sm font-semibold text-slate-800">
            Tipo de observación *
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {TIPOS_OBSERVACION.map((tipo) => {
              const selected = tipoObservacion === tipo;
              return (
                <label
                  key={tipo}
                  className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-3 text-center text-sm font-medium transition-colors ${
                    selected
                      ? 'border-[#15803d] bg-emerald-50 text-[#15803d] ring-2 ring-emerald-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="tipo_observacion"
                    value={tipo}
                    checked={selected}
                    onChange={(e) => setTipoObservacion(e.target.value)}
                    className="sr-only"
                  />
                  {tipo}
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* 4. Descripción breve */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="descripcion"
              className="text-sm font-semibold text-slate-800"
            >
              Descripción breve *
            </label>
            <span
              className={`text-xs font-medium ${
                descripcion.length > MAX_DESC_LENGTH
                  ? 'text-red-600'
                  : 'text-slate-500'
              }`}
            >
              {descripcion.length}/{MAX_DESC_LENGTH}
            </span>
          </div>
          <textarea
            id="descripcion"
            rows={4}
            required
            maxLength={MAX_DESC_LENGTH}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Ej.: Humo denso desplazándose desde el este hacia las viviendas, olor fuerte a caña quemada y caída de ceniza negra sobre techos desde hace unos 30 minutos."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#15803d] focus:ring-2 focus:ring-emerald-200 focus:outline-none"
          />
          <p className="mt-1 text-xs text-slate-500">
            Sugerencia: indica intensidad del humo, caída de ceniza/broza y
            duración aproximada. No incluyas nombres de personas ni direcciones
            exactas.
          </p>
        </div>

        {/* 5. Fotografía opcional con limpieza EXIF en Canvas */}
        <div>
          <span className="mb-1.5 block text-sm font-semibold text-slate-800">
            Fotografía (opcional)
          </span>

          {!processedImage ? (
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition-colors hover:border-[#15803d] hover:bg-emerald-50/40">
              {processingImage ? (
                <>
                  <Loader2 className="h-7 w-7 animate-spin text-[#15803d]" />
                  <span className="text-xs font-medium text-slate-700">
                    Optimizando imagen y eliminando metadatos EXIF...
                  </span>
                </>
              ) : (
                <>
                  <Camera className="h-7 w-7 text-slate-400" />
                  <span className="text-sm font-medium text-slate-700">
                    Toca para adjuntar una foto desde tu celular o galería
                  </span>
                  <span className="text-xs text-slate-500">
                    JPG, PNG o WEBP · Se redimensiona a máx. 1280px y se eliminan
                    datos GPS/EXIF automáticamente
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                disabled={processingImage}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
              <div className="flex items-start gap-3">
                <img
                  src={previewUrl}
                  alt="Vista previa limpia"
                  className="h-24 w-24 shrink-0 rounded-lg border border-slate-200 object-cover"
                />
                <div className="flex-1 text-xs">
                  <p className="font-semibold text-emerald-900">
                    Foto lista y metadatos EXIF eliminados
                  </p>
                  <p className="mt-1 text-slate-600">
                    Resolución: {processedImage.width} × {processedImage.height}{' '}
                    px (JPEG)
                  </p>
                  <p className="text-slate-600">
                    Peso optimizado:{' '}
                    {formatFileSize(processedImage.originalSize)} →{' '}
                    <strong>{formatFileSize(processedImage.cleanedSize)}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={clearSelectedImage}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 font-medium text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Quitar foto
                  </button>
                </div>
              </div>
            </div>
          )}

          {imageError && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {imageError}
            </p>
          )}
        </div>

        {/* 6. Advertencia de seguridad física obligatoria */}
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold text-amber-900">
                Advertencia de seguridad y alcance
              </p>
              <p className="mt-0.5">
                No te acerques al fuego ni tomes fotos en zonas de riesgo. Este
                registro es comunitario y no reemplaza una denuncia oficial.
              </p>
            </div>
          </div>
        </div>

        {/* 7. Casilla obligatoria de consentimiento */}
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
          <input
            type="checkbox"
            required
            checked={consentimiento}
            onChange={(e) => setConsentimiento(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#15803d] focus:ring-[#15803d]"
          />
          <span>
            Confirmo que participo de manera voluntaria, que la información
            ingresada corresponde a una observación comunitaria y que{' '}
            <strong>no incluye datos personales sensibles</strong> (nombres,
            DNI, teléfonos o direcciones exactas). *
          </span>
        </label>

        {submitError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <p>{submitError}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || processingImage}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803d] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Guardando reporte...
            </>
          ) : (
            'Enviar reporte comunitario'
          )}
        </button>
      </form>
    </div>
  );
}
