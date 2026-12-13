import { describe, expect, it, vi } from 'vitest';
import { deleteCoordiWith, listCoordiWith } from './history';

function fakeSupabase(row: { image_path: string | null } | null, rows: unknown[] = []) {
  const calls: string[] = [];
  const remove = vi.fn(async () => {
    calls.push('remove');
    return { data: [], error: null };
  });
  const createSignedUrl = vi.fn(async (path: string) => ({ data: { signedUrl: `https://signed/${path}` }, error: null }));
  const storageFrom = vi.fn(() => ({ remove, createSignedUrl }));

  const deleteEqs: [string, unknown][] = [];
  const del = {
    eq: vi.fn((col: string, val: unknown) => {
      deleteEqs.push([col, val]);
      if (deleteEqs.length === 2) calls.push('delete');
      return deleteEqs.length === 2 ? Promise.resolve({ error: null }) : del;
    }),
  };
  const selectChain = {
    eq: vi.fn(() => selectChain),
    maybeSingle: vi.fn(async () => ({ data: row, error: null })),
    order: vi.fn(() => selectChain),
    limit: vi.fn(async () => ({ data: rows, error: null })),
  };
  const from = vi.fn(() => ({ select: vi.fn(() => selectChain), delete: vi.fn(() => del) }));
  return { client: { from, storage: { from: storageFrom } } as never, calls, remove, storageFrom, deleteEqs };
}

describe('deleteCoordiWith', () => {
  it('image_path가 있으면 Storage 파일을 지운 뒤 행을 삭제', async () => {
    const sb = fakeSupabase({ image_path: 'u1/c1.jpg' });
    await deleteCoordiWith(sb.client, 'u1', 'c1');
    expect(sb.storageFrom).toHaveBeenCalledWith('coordi-images');
    expect(sb.remove).toHaveBeenCalledWith(['u1/c1.jpg']);
    expect(sb.calls).toEqual(['remove', 'delete']);
    expect(sb.deleteEqs).toEqual([
      ['id', 'c1'],
      ['user_id', 'u1'],
    ]);
  });

  it('image_path가 null이면 행만 삭제', async () => {
    const sb = fakeSupabase({ image_path: null });
    await deleteCoordiWith(sb.client, 'u1', 'c1');
    expect(sb.remove).not.toHaveBeenCalled();
    expect(sb.calls).toEqual(['delete']);
  });

  it('행이 없으면(남의 기록 등) 아무것도 지우지 않음', async () => {
    const sb = fakeSupabase(null);
    await deleteCoordiWith(sb.client, 'u1', 'c1');
    expect(sb.remove).not.toHaveBeenCalled();
    expect(sb.calls).toEqual([]);
  });
});

describe('listCoordiWith', () => {
  it('행을 화면용으로 바꾸고 이미지 서명 URL을 붙임 (없으면 null)', async () => {
    const rows = [
      {
        id: 'c2',
        place_name: '서울숲',
        category_name: '공원',
        created_at: '2026-12-13T11:00:00Z',
        recommendation: { top: 't', bottom: 'b', outer: 'o', shoes: 's', accessories: 'a', reason: 'r' },
        image_path: 'u1/c2.jpg',
      },
      {
        id: 'c1',
        place_name: '북한산',
        category_name: '등산',
        created_at: '2026-12-13T10:00:00Z',
        recommendation: { top: 't' },
        image_path: null,
      },
    ];
    const sb = fakeSupabase(null, rows);
    const list = await listCoordiWith(sb.client);
    expect(list).toHaveLength(2);
    expect(list[0]).toMatchObject({ id: 'c2', placeName: '서울숲', categoryName: '공원', imageUrl: 'https://signed/u1/c2.jpg' });
    expect(list[0].recommendation.reason).toBe('r');
    expect(list[1].imageUrl).toBeNull();
    expect(list[1].recommendation.bottom).toBe('');
  });
});
