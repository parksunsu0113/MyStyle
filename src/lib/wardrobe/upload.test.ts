import { describe, expect, it } from 'vitest';
import { MAX_UPLOAD_BYTES, validateUpload } from './upload';

const file = (size: number, type: string) => new File([new Uint8Array(size)], 'x', { type });

describe('validateUpload', () => {
  it('4MB까지 허용, 4MB+1바이트는 거부', () => {
    expect(MAX_UPLOAD_BYTES).toBe(4 * 1024 * 1024);
    expect(validateUpload(file(MAX_UPLOAD_BYTES, 'image/jpeg'))).toEqual({ ok: true });
    const r = validateUpload(file(MAX_UPLOAD_BYTES + 1, 'image/jpeg'));
    expect(r).toEqual({ ok: false, error: '사진은 4MB 이하여야 합니다.' });
  });

  it('JPG·PNG·WEBP만 허용 (GIF 거부)', () => {
    expect(validateUpload(file(10, 'image/webp'))).toEqual({ ok: true });
    expect(validateUpload(file(10, 'image/png'))).toEqual({ ok: true });
    expect(validateUpload(file(10, 'image/gif'))).toEqual({ ok: false, error: 'JPG, PNG, WEBP 사진만 가능합니다.' });
  });

  it('빈 파일 거부', () => {
    expect(validateUpload(file(0, 'image/png')).ok).toBe(false);
  });
});
