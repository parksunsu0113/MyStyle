import { getApiUser } from '@/lib/auth/session';
import { getProfileWith } from '@/lib/profile';
import { consumeQuota, QUOTA } from '@/lib/usage';
import { createCoordi } from '@/lib/coordi/generate';
import { generateJson } from '@/lib/ai/text';
import { generateImage } from '@/lib/ai/image';
import { AiError } from '@/lib/ai/errors';
import type { SelectedPlace } from '@/lib/coordi/types';

const json = (body: unknown, status = 200) => Response.json(body, { status });

/** 요청 본문의 place를 검사·정리한다. 잘못되면 null */
function parsePlace(raw: unknown): SelectedPlace | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  const placeName = typeof p.placeName === 'string' ? p.placeName.trim() : '';
  if (!placeName || placeName.length > 120) return null;
  const categoryName =
    typeof p.categoryName === 'string' && p.categoryName.trim() ? p.categoryName.trim().slice(0, 120) : '일반 장소';
  const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : NaN);
  const str = (x: unknown) => (typeof x === 'string' ? x.slice(0, 200) : undefined);
  return {
    id: typeof p.id === 'string' ? p.id.slice(0, 100) : 'custom',
    placeName,
    categoryName,
    addressName: str(p.addressName),
    roadAddressName: str(p.roadAddressName),
    lat: num(p.lat),
    lng: num(p.lng),
  };
}

export async function POST(request: Request) {
  const session = await getApiUser();
  if (!session) return json({ error: '로그인이 필요해요.' }, 401);
  const { supabase, user } = session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: '요청 형식이 올바르지 않아요.' }, 400);
  }
  const place = parsePlace((body as { place?: unknown } | null)?.place);
  if (!place) return json({ error: '장소를 검색하거나 선택해 주세요. (장소명 1~120자)' }, 400);

  const profile = await getProfileWith(supabase, user.id);
  if (!profile) {
    return json({ error: '코디를 만들려면 먼저 프로필에 성별·키·몸무게를 저장해 주세요.', needProfile: true }, 400);
  }

  if (!(await consumeQuota(supabase, 'coordinate'))) {
    return json({ error: `오늘 코디 생성 횟수(${QUOTA.coordinate}회)를 모두 사용했어요.` }, 429);
  }

  try {
    const result = await createCoordi(
      { supabase, userId: user.id, body: profile, generateJson, generateImage },
      place,
    );
    return json(result);
  } catch (e) {
    console.error('[api/coordinate]', e);
    const message =
      e instanceof AiError && e.code === 'NO_KEY'
        ? 'AI 키가 설정되지 않았어요. 관리자에게 문의해 주세요.'
        : 'AI 코디를 만들지 못했어요. 잠시 후 다시 시도해 주세요.';
    return json({ error: message }, 502);
  }
}
