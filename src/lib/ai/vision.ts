import 'server-only';
import { callGeminiJson } from './gemini';

/** 사진 + 지시문 → JSON (스키마 강제) */
export function analyzeImage<T>(opts: {
  instruction: string;
  image: Buffer;
  mimeType: string;
  schema: object;
}): Promise<T> {
  return callGeminiJson<T>({
    schema: opts.schema,
    contents: [
      {
        role: 'user',
        parts: [{ text: opts.instruction }, { inlineData: { mimeType: opts.mimeType, data: opts.image.toString('base64') } }],
      },
    ],
  });
}
