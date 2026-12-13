/** 옷장 사진 업로드 검증 (조예지 route.js 규칙: JPG·PNG·WEBP, 4MB 이하) */

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export function validateUpload(file: File): { ok: true } | { ok: false; error: string } {
  if (!(ALLOWED_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, error: 'JPG, PNG, WEBP 사진만 가능합니다.' };
  }
  if (file.size === 0) return { ok: false, error: '빈 파일입니다.' };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: '사진은 4MB 이하여야 합니다.' };
  return { ok: true };
}

/** 바이트로 실제 형식 확인. JPG·PNG·WEBP가 아니면 null (확장자만 바꾼 파일 차단) */
export function detectImage(buf: Buffer): { ext: 'png' | 'jpg' | 'webp'; contentType: string } | null {
  if (buf.length >= 8 && buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') {
    return { ext: 'png', contentType: 'image/png' };
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', contentType: 'image/jpeg' };
  }
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    return { ext: 'webp', contentType: 'image/webp' };
  }
  return null;
}

export const WARDROBE_CATEGORIES = ['상의', '하의', '신발', '기타'] as const;
export type WardrobeCategory = (typeof WARDROBE_CATEGORIES)[number];

export function isWardrobeCategory(v: unknown): v is WardrobeCategory {
  return typeof v === 'string' && (WARDROBE_CATEGORIES as readonly string[]).includes(v);
}
