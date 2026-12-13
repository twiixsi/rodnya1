'use client';

import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  compressImageFile,
  formatBytesRu,
  CompressionStats,
} from '@/lib/utils/image-compression';

export interface UploadedAssetResult {
  url: string;
  storagePath: string;
  fileName: string;
  formattedSize: string;
  stats?: CompressionStats;
}

function makeRandomKey(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Загружает аватар пользователя в публичный бакет `avatars` (авто-сжатие в WebP ≤ 400px).
 */
export async function uploadCompressedAvatar(
  userId: string,
  file: File
): Promise<UploadedAssetResult> {
  const { file: compressed, stats } = await compressImageFile(file, 'avatar');

  if (!isSupabaseConfigured || !supabase) {
    return {
      url: URL.createObjectURL(compressed),
      storagePath: `${userId}/avatar.webp`,
      fileName: compressed.name,
      formattedSize: stats.formattedCompressed,
      stats,
    };
  }

  const ext = compressed.type === 'image/webp' ? 'webp' : 'jpg';
  const storagePath = `${userId}/avatar.${ext}`;

  const { error } = await supabase.storage
    .from('avatars')
    .upload(storagePath, compressed, {
      contentType: compressed.type,
      cacheControl: '3600',
      upsert: true,
    });

  if (error) {
    throw new Error(`Ошибка загрузки аватара: ${error.message}`);
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(storagePath);
  return {
    url: `${data.publicUrl}?v=${Date.now()}`,
    storagePath,
    fileName: compressed.name,
    formattedSize: stats.formattedCompressed,
    stats,
  };
}

/**
 * Загружает фото ребёнка в бакет `children-photos` (авто-сжатие в WebP ≤ 480px).
 */
export async function uploadCompressedChildPhoto(
  userId: string,
  file: File
): Promise<UploadedAssetResult> {
  const { file: compressed, stats } = await compressImageFile(file, 'child_photo');

  if (!isSupabaseConfigured || !supabase) {
    return {
      url: URL.createObjectURL(compressed),
      storagePath: `${userId}/${makeRandomKey()}.webp`,
      fileName: compressed.name,
      formattedSize: stats.formattedCompressed,
      stats,
    };
  }

  const ext = compressed.type === 'image/webp' ? 'webp' : 'jpg';
  const storagePath = `${userId}/${makeRandomKey()}.${ext}`;

  const { error } = await supabase.storage
    .from('children-photos')
    .upload(storagePath, compressed, {
      contentType: compressed.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(`Ошибка загрузки фото ребёнка: ${error.message}`);
  }

  const { data } = supabase.storage
    .from('children-photos')
    .getPublicUrl(storagePath);

  return {
    url: data.publicUrl,
    storagePath,
    fileName: compressed.name,
    formattedSize: stats.formattedCompressed,
    stats,
  };
}

/**
 * Загружает документ (изображение автоматически сжимается в WebP ≤ 1280px, PDF проверяется на ≤ 3 МБ)
 * в приватный бакет `documents`.
 */
export async function uploadCompressedDocument(
  userId: string,
  file: File
): Promise<UploadedAssetResult> {
  let payloadFile = file;
  let stats: CompressionStats | undefined;

  if (file.type.startsWith('image/')) {
    const res = await compressImageFile(file, 'document');
    payloadFile = res.file;
    stats = res.stats;
  } else if (file.size > 3 * 1024 * 1024) {
    throw new Error('Размер PDF-документа не должен превышать 3 МБ');
  }

  const ext =
    payloadFile.type === 'application/pdf'
      ? 'pdf'
      : payloadFile.type === 'image/webp'
      ? 'webp'
      : 'jpg';
  const storagePath = `${userId}/${makeRandomKey()}.${ext}`;

  if (!isSupabaseConfigured || !supabase) {
    return {
      url: URL.createObjectURL(payloadFile),
      storagePath,
      fileName: payloadFile.name,
      formattedSize: formatBytesRu(payloadFile.size),
      stats,
    };
  }

  const { error } = await supabase.storage
    .from('documents')
    .upload(storagePath, payloadFile, {
      contentType: payloadFile.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(`Ошибка загрузки документа: ${error.message}`);
  }

  const { data: signed } = await supabase.storage
    .from('documents')
    .createSignedUrl(storagePath, 60 * 60 * 24 * 7);

  return {
    url: signed?.signedUrl || '#',
    storagePath,
    fileName: payloadFile.name,
    formattedSize: formatBytesRu(payloadFile.size),
    stats,
  };
}

/**
 * Получить свежую подписанную ссылку на приватный документ в Supabase Storage.
 */
export async function getDocumentSignedUrl(storagePath: string): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase || !storagePath) return null;
  const { data, error } = await supabase.storage
    .from('documents')
    .createSignedUrl(storagePath, 60 * 60);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
