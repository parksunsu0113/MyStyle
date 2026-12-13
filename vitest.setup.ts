import { vi } from 'vitest';
// 'server-only'는 Next 번들러 밖(테스트)에서 import하면 오류를 내므로 빈 모듈로 대체
vi.mock('server-only', () => ({}));
