/**
 * 휴대폰 카메라 사진(보통 4~10MB)을 올리기 전에 줄이는 계산 (서버 한도 4MB는 그대로)
 */
import { MAX_UPLOAD_BYTES } from './upload';

export const RESIZE_MAX_SIDE = 1600;
const RESIZABLE = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** 4MB를 넘거나 HEIC면 줄여서(JPG로) 보낸다. HEIC 변환은 사파리처럼 브라우저가 HEIC를 읽을 수 있을 때만 된다 */
export function needsResize(file: { size: number; type: string }): boolean {
  if (!RESIZABLE.includes(file.type)) return false;
  return file.size > MAX_UPLOAD_BYTES || file.type === 'image/heic' || file.type === 'image/heif';
}

/** 브라우저 전용: 긴 변 1600px JPG(품질 0.85)로 다시 그린다. 실패하면 원본을 돌려준다 */
export async function downscaleImage(file: File): Promise<File> {
  if (!needsResize(file)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = fitWithin(bitmap.width, bitmap.height, RESIZE_MAX_SIDE);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    // JPG는 투명을 못 담아 검게 되므로 흰 바탕을 먼저 깐다 (배경을 지운 PNG 옷 사진)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}
