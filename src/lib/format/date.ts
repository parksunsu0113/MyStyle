/**
 * 한국 시간(KST, UTC+9, 서머타임 없음) 날짜 표기.
 * Intl은 서버(Node)에서 'PM', 브라우저에서 '오후'처럼 결과가 달라 화면 불일치(hydration 오류)를 내므로 직접 계산한다.
 */
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function formatKstDateTime(iso: string): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const d = new Date(t + KST_OFFSET_MS);
  const hour24 = d.getUTCHours();
  const ampm = hour24 < 12 ? '오전' : '오후';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${ampm} ${pad(hour12)}:${pad(d.getUTCMinutes())}`;
}
