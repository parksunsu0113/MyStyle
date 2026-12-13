import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const generateContent = vi.fn();
vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

import { generateJson } from './text';
import { analyzeImage } from './vision';
import { AiError } from './errors';

beforeEach(() => {
  generateContent.mockReset();
  vi.stubEnv('GEMINI_API_KEY', 'test-key');
});
afterEach(() => vi.unstubAllEnvs());

const opts = { system: 'sys', user: 'hi', schema: { type: 'object' } };

describe('generateJson', () => {
  it('JSON 응답을 객체로 돌려주고 기본 모델·JSON 설정으로 호출', async () => {
    generateContent.mockResolvedValue({ text: '{"a":1}' });
    await expect(generateJson(opts)).resolves.toEqual({ a: 1 });
    const call = generateContent.mock.calls[0][0];
    expect(call.model).toBe('gemini-3.5-flash-lite');
    expect(call.config.responseMimeType).toBe('application/json');
    expect(call.config.responseJsonSchema).toEqual({ type: 'object' });
    expect(call.config.systemInstruction).toBe('sys');
  });

  it('GEMINI_TEXT_MODEL 환경변수로 모델 변경', async () => {
    vi.stubEnv('GEMINI_TEXT_MODEL', 'gemini-other');
    generateContent.mockResolvedValue({ text: '{}' });
    await generateJson(opts);
    expect(generateContent.mock.calls[0][0].model).toBe('gemini-other');
  });

  it('JSON이 아니면 INVALID_JSON', async () => {
    generateContent.mockResolvedValue({ text: 'not json' });
    await expect(generateJson(opts)).rejects.toMatchObject({ code: 'INVALID_JSON' });
  });

  it('키가 없으면 NO_KEY (호출 안 함)', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    await expect(generateJson(opts)).rejects.toBeInstanceOf(AiError);
    await expect(generateJson(opts)).rejects.toMatchObject({ code: 'NO_KEY' });
    expect(generateContent).not.toHaveBeenCalled();
  });

  it('SDK 오류는 UPSTREAM', async () => {
    generateContent.mockRejectedValue(new Error('503'));
    await expect(generateJson(opts)).rejects.toMatchObject({ code: 'UPSTREAM' });
  });
});

describe('analyzeImage', () => {
  it('이미지를 base64 inlineData로 보낸다', async () => {
    generateContent.mockResolvedValue({ text: '{"isClothing":true}' });
    const r = await analyzeImage({ instruction: '분석', image: Buffer.from('abc'), mimeType: 'image/png', schema: {} });
    expect(r).toEqual({ isClothing: true });
    const parts = generateContent.mock.calls[0][0].contents[0].parts;
    expect(parts[1]).toEqual({ inlineData: { mimeType: 'image/png', data: Buffer.from('abc').toString('base64') } });
  });
});
