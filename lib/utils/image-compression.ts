'use client';

export type CompressionPreset = 'avatar' | 'child_photo' | 'document' | 'chat';

export interface CompressionStats {
  originalBytes: number;
  compressedBytes: number;
  savedPercent: number;
  width: number;
  height: number;
  mimeType: string;
  formattedOriginal: string;
  formattedCompressed: string;
}

export interface CompressedFileResult {
  file: File;
  stats: CompressionStats;
}

const PRESETS: Record<
  CompressionPreset,
  { maxDim: number; initialQuality: number; targetMaxBytes: number }
> = {
  avatar: { maxDim: 400, initialQuality: 0.78, targetMaxBytes: 150 * 1024 },
  child_photo: { maxDim: 480, initialQuality: 0.78, targetMaxBytes: 180 * 1024 },
  document: { maxDim: 1280, initialQuality: 0.8, targetMaxBytes: 450 * 1024 },
  chat: { maxDim: 1024, initialQuality: 0.78, targetMaxBytes: 350 * 1024 },
};

export function formatBytesRu(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Б';
  if (bytes < 1024) return `${Math.round(bytes)} Б`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} МБ`;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function replaceExtension(fileName: string, newExt: string): string {
  const base = fileName.replace(/\.[^.]+$/, '') || 'image';
  return `${base}.${newExt}`;
}

/**
 * Сжимает изображение на стороне клиента (ресайз + WebP + удаление EXIF)
 * перед отправкой в Supabase Storage, чтобы экономить место и трафик.
 */
export async function compressImageFile(
  file: File,
  preset: CompressionPreset = 'document'
): Promise<CompressedFileResult> {
  if (!file.type.startsWith('image/')) {
    return {
      file,
      stats: {
        originalBytes: file.size,
        compressedBytes: file.size,
        savedPercent: 0,
        width: 0,
        height: 0,
        mimeType: file.type,
        formattedOriginal: formatBytesRu(file.size),
        formattedCompressed: formatBytesRu(file.size),
      },
    };
  }

  const cfg = PRESETS[preset];
  const img = await loadImageFromFile(file);

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const scale = Math.min(1, cfg.maxDim / Math.max(srcW, srcH));
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Не удалось инициализировать Canvas для сжатия изображения');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Пробуем WebP (наилучшее сжатие), при отсутствии поддержки — JPEG
  let mimeType = 'image/webp';
  let ext = 'webp';
  let quality = cfg.initialQuality;
  let blob = await canvasToBlob(canvas, mimeType, quality);

  if (!blob || blob.type !== 'image/webp') {
    mimeType = 'image/jpeg';
    ext = 'jpg';
    blob = await canvasToBlob(canvas, mimeType, quality);
  }

  // Пошагово снижаем качество, если файл всё ещё крупнее целевого лимита
  while (blob && blob.size > cfg.targetMaxBytes && quality > 0.48) {
    quality = Number((quality - 0.1).toFixed(2));
    const smaller = await canvasToBlob(canvas, mimeType, quality);
    if (smaller) {
      blob = smaller;
    } else {
      break;
    }
  }

  if (!blob) {
    throw new Error('Не удалось сжать изображение');
  }

  const compressedFile = new File([blob], replaceExtension(file.name, ext), {
    type: mimeType,
    lastModified: Date.now(),
  });

  const savedPercent =
    file.size > 0
      ? Math.max(0, Math.round(((file.size - compressedFile.size) / file.size) * 100))
      : 0;

  return {
    file: compressedFile,
    stats: {
      originalBytes: file.size,
      compressedBytes: compressedFile.size,
      savedPercent,
      width: targetW,
      height: targetH,
      mimeType,
      formattedOriginal: formatBytesRu(file.size),
      formattedCompressed: formatBytesRu(compressedFile.size),
    },
  };
}
