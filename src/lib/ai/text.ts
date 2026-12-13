import 'server-only';
import { callGeminiJson } from './gemini';

/** 글 → JSON (스키마 강제). 실패: NO_KEY / UPSTREAM / INVALID_JSON */
export function generateJson<T>(opts: { system: string; user: string; schema: object }): Promise<T> {
  return callGeminiJson<T>({ system: opts.system, contents: opts.user, schema: opts.schema });
}
