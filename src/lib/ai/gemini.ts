import 'server-only';
import { GoogleGenAI } from '@google/genai';
import { AiError } from './errors';

/** 글·비전 공통 Gemini 호출 (조예지 scan/route.js 방식: JSON 응답 + 스키마) */
export async function callGeminiJson<T>(args: {
  contents: unknown;
  schema: object;
  system?: string;
}): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AiError('NO_KEY', 'GEMINI_API_KEY가 .env.local에 없습니다.');
  const ai = new GoogleGenAI({ apiKey });

  let text: string | undefined;
  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_TEXT_MODEL || 'gemini-3.5-flash-lite',
      contents: args.contents as never,
      config: {
        ...(args.system ? { systemInstruction: args.system } : {}),
        responseMimeType: 'application/json',
        responseJsonSchema: args.schema,
      },
    });
    text = response.text;
  } catch (e) {
    throw new AiError('UPSTREAM', e instanceof Error ? e.message : String(e));
  }

  try {
    return JSON.parse(text ?? '') as T;
  } catch {
    throw new AiError('INVALID_JSON', 'Gemini 응답이 JSON이 아닙니다.');
  }
}
