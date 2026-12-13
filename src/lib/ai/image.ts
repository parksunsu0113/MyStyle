import 'server-only';
import { AiError } from './errors';

const ENDPOINT = (accountId: string, model: string) =>
  `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${model}`;

/**
 * Cloudflare Workers AI 이미지 생성.
 * - inputImage 없음: 글 → 이미지 (CLOUDFLARE_IMAGE_MODEL, 기본 flux-1-schnell, 백수민 server.ts 방식 JSON 요청).
 *   schnell은 크기 지정을 받지 않으므로 width/height는 프롬프트(9:16 등)로 표현한다.
 * - inputImage 있음: 참고 사진 → 이미지 (CLOUDFLARE_WARDROBE_MODEL, 기본 flux-2-klein-4b, 조예지 generate.js 방식 multipart).
 * 실패: NO_KEY / IMAGE_FAILED
 */
export async function generateImage(
  prompt: string,
  opts: { width: number; height: number; inputImage?: Buffer },
): Promise<Buffer> {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !accountId) throw new AiError('NO_KEY', 'CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID가 .env.local에 없습니다.');

  let url: string;
  let init: RequestInit;
  if (opts.inputImage) {
    const form = new FormData();
    form.append('prompt', prompt);
    form.append('width', String(opts.width));
    form.append('height', String(opts.height));
    form.append('input_image_0', new Blob([new Uint8Array(opts.inputImage)], { type: 'image/jpeg' }), 'input.jpg');
    url = ENDPOINT(accountId, process.env.CLOUDFLARE_WARDROBE_MODEL || '@cf/black-forest-labs/flux-2-klein-4b');
    init = { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form };
  } else {
    url = ENDPOINT(accountId, process.env.CLOUDFLARE_IMAGE_MODEL || '@cf/black-forest-labs/flux-1-schnell');
    init = {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, steps: 4 }),
    };
  }

  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(60_000) });
  } catch (e) {
    throw new AiError('IMAGE_FAILED', `Cloudflare 요청 실패: ${e instanceof Error ? e.message : e}`);
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new AiError('IMAGE_FAILED', `Cloudflare HTTP ${res.status} ${detail.slice(0, 200)}`);
  }

  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0) throw new AiError('IMAGE_FAILED', '빈 이미지 응답');
    return buf;
  }
  const data = (await res.json().catch(() => null)) as { success?: boolean; result?: { image?: string } } | null;
  const b64 = data?.result?.image?.replace(/^data:image\/\w+;base64,/, '').trim();
  if (!data || data.success === false || !b64) throw new AiError('IMAGE_FAILED', '응답에 이미지가 없습니다.');
  return Buffer.from(b64, 'base64');
}
