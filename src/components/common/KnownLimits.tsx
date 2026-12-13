import { Info } from 'lucide-react';

/** 기능 사용 전 "이럴 때는 실패할 수 있어요" 안내 — 접어 두었다가 필요할 때 펼쳐 본다 */
export default function KnownLimits({ items, className = '' }: { items: readonly string[]; className?: string }) {
  return (
    <details className={`group rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-slate-600 ${className}`}>
      <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-slate-700">
        <Info className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        이용 안내 — 이런 경우엔 실패할 수 있어요 (버그가 아니에요)
        <span className="ml-auto text-xs font-normal text-slate-400 group-open:hidden">펼치기</span>
        <span className="ml-auto hidden text-xs font-normal text-slate-400 group-open:inline">접기</span>
      </summary>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-relaxed">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </details>
  );
}
