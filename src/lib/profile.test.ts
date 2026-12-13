import { describe, expect, it } from 'vitest';
import { saveProfileWith, rowToBody } from './profile';

function fakeSupabase(result: { error: { message: string } | null } = { error: null }) {
  const calls: { table: string; row: unknown; opts: unknown }[] = [];
  return {
    calls,
    client: {
      from(table: string) {
        return {
          upsert(row: unknown, opts: unknown) {
            calls.push({ table, row, opts });
            return Promise.resolve(result);
          },
        };
      },
    },
  };
}

describe('saveProfileWith', () => {
  it('유효한 입력은 snake_case 컬럼으로 upsert하고 빈 선택 항목은 null', async () => {
    const fake = fakeSupabase();
    const r = await saveProfileWith(fake.client as never, 'user-1', {
      gender: 'female', height: '165', weight: 55, shoulderWidth: 38, thigh: '', chest: null, waist: 66, arm: undefined, shoeSize: 240,
    });
    expect(r).toEqual({ ok: true });
    expect(fake.calls).toEqual([
      {
        table: 'profiles',
        row: { id: 'user-1', gender: 'female', height: 165, weight: 55, shoulder_width: 38, thigh: null, chest: null, waist: 66, arm: null, shoe_size: 240 },
        opts: { onConflict: 'id' },
      },
    ]);
  });

  it('키가 없으면 저장하지 않고 오류를 돌려준다', async () => {
    const fake = fakeSupabase();
    const r = await saveProfileWith(fake.client as never, 'user-1', { gender: 'male', weight: 70 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.height).toBe('키는 50~250cm 사이로 입력해 주세요.');
    expect(fake.calls).toHaveLength(0);
  });

  it('DB 오류는 일반 오류 메시지로', async () => {
    const fake = fakeSupabase({ error: { message: 'boom' } });
    const r = await saveProfileWith(fake.client as never, 'user-1', { gender: 'male', height: 175, weight: 70 });
    expect(r).toEqual({ ok: false, errors: { form: '저장하지 못했어요. 잠시 후 다시 시도해 주세요.' } });
  });
});

describe('rowToBody', () => {
  it('DB 행을 BodyInfo로', () => {
    expect(
      rowToBody({ id: 'u', gender: 'male', height: 175, weight: 70, shoulder_width: null, thigh: 55, chest: null, waist: null, arm: null, shoe_size: 270, created_at: '', updated_at: '' }),
    ).toEqual({ gender: 'male', height: 175, weight: 70, shoulderWidth: null, thigh: 55, chest: null, waist: null, arm: null, shoeSize: 270 });
  });
});
