/**
 * ============================================================================
 * [파일명] next.config.mjs
 * [역할] Next.js 애플리케이션 동작 및 빌드 설정 파일
 * [설명]
 *   - allowedDevOrigins: AI Studio 미리보기 도메인(*.run.app 등)에서
 *     Next.js 개발 리소스(JS 번들, HMR 등)가 403으로 차단되지 않도록 허용합니다.
 * ============================================================================
 */

const appUrlHost = (() => {
  try {
    return process.env.APP_URL ? new URL(process.env.APP_URL).hostname : null;
  } catch {
    return null;
  }
})();

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: [
    '*.run.app',
    '*.asia-northeast1.run.app',
    'ais-dev-a346rlhczra3zyt4bo5gmc-19926727142.asia-northeast1.run.app',
    'ais-pre-a346rlhczra3zyt4bo5gmc-19926727142.asia-northeast1.run.app',
    'aistudio.google.com',
    '*.aistudio.google.com',
    'localhost',
    '127.0.0.1',
    ...(appUrlHost ? [appUrlHost] : []),
  ],
};

export default nextConfig;
