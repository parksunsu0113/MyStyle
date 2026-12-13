import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';

export type ImageBucket = 'coordi-images' | 'wardrobe-images';

/** 비공개 버킷 파일의 1시간짜리 서명 URL. 경로가 없거나 실패하면 null */
export async function signedUrl(
  supabase: SupabaseClient<Database>,
  bucket: ImageBucket,
  path: string | null,
): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 60 * 60);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

/** 이미지 바이트의 실제 형식 (확장자·Content-Type 결정용) */
export function sniffImage(buf: Buffer): { ext: 'png' | 'jpg' | 'webp'; contentType: string } {
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: 'png', contentType: 'image/png' };
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', contentType: 'image/jpeg' };
  }
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    return { ext: 'webp', contentType: 'image/webp' };
  }
  return { ext: 'png', contentType: 'image/png' };
}
