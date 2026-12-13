// 스크립트(Next 밖)에서 'server-only'가 오류를 내지 않도록 빈 모듈로 등록
const p = require.resolve('server-only');
require.cache[p] = { id: p, filename: p, loaded: true, exports: {} };
