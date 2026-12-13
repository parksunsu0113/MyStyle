import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { generateImage } from './image';

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('CLOUDFLARE_API_TOKEN', 'tok');
  vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'a'.repeat(32));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('generateImage', () => {
  it('글만으로 생성: flux-1-schnell에 JSON 요청, base64 → Buffer', async () => {
    fetchMock.mockResolvedValue(json({ success: true, result: { image: Buffer.from('PNG').toString('base64') } }));
    const buf = await generateImage('a mannequin', { width: 576, height: 1024 });
    expect(buf.toString()).toBe('PNG');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`https://api.cloudflare.com/client/v4/accounts/${'a'.repeat(32)}/ai/run/@cf/black-forest-labs/flux-1-schnell`);
    expect(init.headers.Authorization).toBe('Bearer tok');
    expect(JSON.parse(init.body)).toMatchObject({ prompt: 'a mannequin' });
  });

  it('참고 이미지가 있으면 옷장 모델(flux-2-klein-4b)에 multipart로', async () => {
    fetchMock.mockResolvedValue(json({ success: true, result: { image: Buffer.from('JPG').toString('base64') } }));
    await generateImage('product photo', { width: 512, height: 512, inputImage: Buffer.from('raw') });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/@cf\/black-forest-labs\/flux-2-klein-4b$/);
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get('width')).toBe('512');
    expect((init.body as FormData).get('input_image_0')).toBeInstanceOf(Blob);
  });

  it('HTTP 500 → IMAGE_FAILED', async () => {
    fetchMock.mockResolvedValue(json({ success: false }, 500));
    await expect(generateImage('x', { width: 512, height: 512 })).rejects.toMatchObject({ code: 'IMAGE_FAILED' });
  });

  it('응답에 이미지가 없으면 IMAGE_FAILED', async () => {
    fetchMock.mockResolvedValue(json({ success: true, result: {} }));
    await expect(generateImage('x', { width: 512, height: 512 })).rejects.toMatchObject({ code: 'IMAGE_FAILED' });
  });

  it('네트워크 오류 → IMAGE_FAILED', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    await expect(generateImage('x', { width: 512, height: 512 })).rejects.toMatchObject({ code: 'IMAGE_FAILED' });
  });

  it('키가 없으면 NO_KEY', async () => {
    vi.stubEnv('CLOUDFLARE_API_TOKEN', '');
    await expect(generateImage('x', { width: 512, height: 512 })).rejects.toMatchObject({ code: 'NO_KEY' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
