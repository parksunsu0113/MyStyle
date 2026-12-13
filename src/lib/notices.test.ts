import { describe, expect, it } from 'vitest';
import { COORDI_NOTICES, WARDROBE_NOTICES, RETRY_HINT } from './notices';
import { QUOTA } from './usage';

describe('기능별 안내문', () => {
  it('코디 안내에 하루 횟수와 이미지 실패 시 글은 저장된다는 내용이 있다', () => {
    const text = COORDI_NOTICES.join(' ');
    expect(text).toContain(`${QUOTA.coordinate}번`);
    expect(text).toContain('코디 글은 그대로 저장');
    expect(text).toContain('직접 입력');
  });

  it('옷장 안내에 하루 횟수, 원본 사진 사용, HEIC 안내가 있다', () => {
    const text = WARDROBE_NOTICES.join(' ');
    expect(text).toContain(`${QUOTA.scan}번`);
    expect(text).toContain('원본 사진');
    expect(text).toContain('HEIC');
  });

  it('재시도 안내는 버그가 아니라는 점을 알려준다', () => {
    expect(RETRY_HINT).toContain('다시 시도');
  });
});
