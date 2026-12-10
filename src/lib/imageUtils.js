const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.8;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Procesa una imagen en el navegador mediante un <canvas> HTML5:
 * - Redimensiona a máximo 1280px en su lado mayor (sin agrandar imágenes pequeñas)
 * - Exporta a JPEG calidad 0.8
 * - Elimina automáticamente metadatos EXIF (ubicación GPS, modelo de cámara, etc.)
 */
export async function sanitizeImageForUpload(file) {
  if (!file) return null;

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      'Formato no permitido. Sube únicamente imágenes JPG, PNG o WEBP.'
    );
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImage(objectUrl);

    let targetWidth = img.naturalWidth || img.width;
    let targetHeight = img.naturalHeight || img.height;

    if (targetWidth > MAX_DIMENSION || targetHeight > MAX_DIMENSION) {
      if (targetWidth >= targetHeight) {
        targetHeight = Math.round((targetHeight * MAX_DIMENSION) / targetWidth);
        targetWidth = MAX_DIMENSION;
      } else {
        targetWidth = Math.round((targetWidth * MAX_DIMENSION) / targetHeight);
        targetHeight = MAX_DIMENSION;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('No se pudo procesar la imagen en este navegador.');
    }

    // Fondo blanco para evitar fondos negros al convertir PNG con transparencia a JPEG
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('No se pudo exportar la imagen procesada.'));
        },
        'image/jpeg',
        JPEG_QUALITY
      );
    });

    if (blob.size > MAX_UPLOAD_BYTES) {
      throw new Error(
        'La imagen procesada supera el límite de 5 MB. Intenta con una foto más liviana.'
      );
    }

    return {
      blob,
      originalSize: file.size,
      cleanedSize: blob.size,
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('No se pudo leer el archivo de imagen seleccionado.'));
    img.src = src;
  });
}

export function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
