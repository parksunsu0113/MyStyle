/**
 * ============================================================================
 * [파일명] scripts/dev.mjs
 * [역할] Next.js 개발 서버 실행 스크립트 (포트 3000 고정)
 * [설명] 외부 실행 환경에서 전달하는 --host/--port 인자와 충돌하지 않고 Next.js 개발 서버를 실행합니다.
 * ============================================================================
 */

import { spawn } from 'node:child_process';

const child = spawn('npx', ['next', 'dev', '-p', '3000', '-H', '0.0.0.0'], {
  stdio: 'inherit',
  shell: false,
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal);
    }
  });
}

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
