-- ============================================================================
-- ALERTA LAREDO - Esquema de Base de Datos, RLS, Storage y Datos de Prueba
-- Proyecto universitario - Registro y Monitoreo Comunitario de Quemas de Caña
-- Distrito de Laredo, Trujillo, Perú
-- ============================================================================
-- Ejecutar este archivo completo en el SQL Editor de Supabase.

-- 1. TABLA PRINCIPAL: reportes
CREATE TABLE IF NOT EXISTS public.reportes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text UNIQUE NOT NULL,
  fecha_evento timestamptz NOT NULL,
  sector text NOT NULL,
  lat_aprox double precision NOT NULL,
  lng_aprox double precision NOT NULL,
  tipo_observacion text NOT NULL CHECK (
    tipo_observacion IN (
      'Quema visible',
      'Humo denso',
      'Caída de ceniza / broza'
    )
  ),
  descripcion text NOT NULL CHECK (char_length(descripcion) BETWEEN 5 AND 400),
  foto_url text,
  estado text NOT NULL DEFAULT 'Recibido' CHECK (
    estado IN (
      'Recibido',
      'En revisión interna',
      'Publicado (reporte ciudadano)',
      'Descartado / No concluyente'
    )
  ),
  nota_moderacion text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Índices para acelerar filtros y búsqueda por código
CREATE INDEX IF NOT EXISTS idx_reportes_codigo ON public.reportes (codigo);
CREATE INDEX IF NOT EXISTS idx_reportes_fecha_evento ON public.reportes (fecha_evento DESC);
CREATE INDEX IF NOT EXISTS idx_reportes_sector ON public.reportes (sector);
CREATE INDEX IF NOT EXISTS idx_reportes_estado ON public.reportes (estado);

-- 2. SEGURIDAD A NIVEL DE FILA (RLS)
ALTER TABLE public.reportes ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas previas si se vuelve a ejecutar el script
DROP POLICY IF EXISTS "Lectura publica de reportes" ON public.reportes;
DROP POLICY IF EXISTS "Insercion publica solo como Recibido" ON public.reportes;
DROP POLICY IF EXISTS "Actualizacion solo para administradores autenticados" ON public.reportes;
DROP POLICY IF EXISTS "Eliminacion solo para administradores autenticados" ON public.reportes;

-- Cualquier usuario (anónimo o autenticado) puede consultar reportes para transparencia y seguimiento
CREATE POLICY "Lectura publica de reportes"
  ON public.reportes
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Cualquier ciudadano anónimo puede registrar un reporte únicamente en estado inicial 'Recibido'
CREATE POLICY "Insercion publica solo como Recibido"
  ON public.reportes
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    estado = 'Recibido'
    AND nota_moderacion IS NULL
  );

-- Solo administradores autenticados pueden cambiar estado y nota_moderacion
CREATE POLICY "Actualizacion solo para administradores autenticados"
  ON public.reportes
  FOR UPDATE
  TO authenticated
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Solo administradores autenticados pueden eliminar reportes
CREATE POLICY "Eliminacion solo para administradores autenticados"
  ON public.reportes
  FOR DELETE
  TO authenticated
  USING (auth.role() = 'authenticated');

-- 3. STORAGE: Bucket público "evidencias" (solo imágenes <= 5 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'evidencias',
  'evidencias',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Políticas de Storage para el bucket "evidencias"
DROP POLICY IF EXISTS "Lectura publica de evidencias" ON storage.objects;
DROP POLICY IF EXISTS "Subida publica de evidencias" ON storage.objects;
DROP POLICY IF EXISTS "Eliminacion de evidencias por admin" ON storage.objects;

CREATE POLICY "Lectura publica de evidencias"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'evidencias');

CREATE POLICY "Subida publica de evidencias"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'evidencias');

CREATE POLICY "Eliminacion de evidencias por admin"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'evidencias');

-- 4. DATOS DE PRUEBA INICIALES (SEED)
-- Incluye 5 reportes realistas en Laredo; los dos reportes de "Los Héroes"
-- tienen menos de 2 horas de diferencia para demostrar la alerta de posible duplicado en /admin.
INSERT INTO public.reportes (
  codigo,
  fecha_evento,
  sector,
  lat_aprox,
  lng_aprox,
  tipo_observacion,
  descripcion,
  foto_url,
  estado,
  nota_moderacion
)
VALUES
  (
    'LRD-2026-A4F9',
    now() - interval '2 days' + interval '1 hour',
    'Casco Urbano / Cercado de Laredo',
    -8.0897,
    -78.9600,
    'Caída de ceniza / broza',
    'Caída constante de ceniza oscura (broza) sobre techos y patios cerca de la plaza principal desde la tarde. Olor leve a caña quemada arrastrado por el viento.',
    NULL,
    'Publicado (reporte ciudadano)',
    'Reporte ciudadano con descripción consistente y ubicación sectorial válida. No constituye constatación oficial.'
  ),
  (
    'LRD-2026-B7C2',
    now() - interval '1 day' - interval '3 hours',
    'Barraza / Trapiche Alto',
    -8.0980,
    -78.9780,
    'Quema visible',
    'Se observa resplandor y columna de humo gris oscuro proveniente de parcelas cercanas al límite con Barraza al caer la noche.',
    NULL,
    'En revisión interna',
    'En evaluación de consistencia interna con otros reportes de la zona.'
  ),
  (
    'LRD-2026-C9M4',
    now() - interval '5 hours',
    'Los Héroes',
    -8.0845,
    -78.9530,
    'Humo denso',
    'Nube de humo espeso desplazándose hacia las viviendas del sector Los Héroes. Varios vecinos cerraron puertas y ventanas por irritación en la garganta.',
    NULL,
    'Recibido',
    NULL
  ),
  (
    'LRD-2026-D2K8',
    now() - interval '3 hours 40 minutes',
    'Los Héroes',
    -8.0845,
    -78.9530,
    'Humo denso',
    'Persiste humo denso y olor fuerte a quema en calles cercanas a Los Héroes; también comienza a caer ceniza fina sobre los vehículos estacionados.',
    NULL,
    'Recibido',
    NULL
  ),
  (
    'LRD-2026-E5P1',
    now() - interval '4 days',
    'Santo Domingo',
    -8.1050,
    -78.9420,
    'Caída de ceniza / broza',
    'Se percibió algo de polvo en el ambiente pero sin certeza de origen agrícola; posible quema de residuos domésticos en lote cercano.',
    NULL,
    'Descartado / No concluyente',
    'Descripción no concluyente respecto a quema de caña; se mantiene registro histórico para transparencia.'
  )
ON CONFLICT (codigo) DO NOTHING;
