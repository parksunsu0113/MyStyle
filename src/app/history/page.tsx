import { Suspense } from 'react';
import { requireUser } from '@/lib/auth/session';
import { listCoordiWith } from '@/lib/coordi/history';
import { HistoryList } from './HistoryList';

async function HistoryLoader() {
  const { supabase } = await requireUser('/history');
  const items = await listCoordiWith(supabase);
  return <HistoryList items={items} />;
}

export default function HistoryPage() {
  return (
    <main className="mx-auto w-full max-w-[1380px] px-6 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">코디 기록</h1>
        <p className="mt-1 text-sm text-slate-500">지금까지 추천받은 AI 코디가 최신순으로 모여 있어요.</p>
      </div>
      <Suspense fallback={<p className="py-16 text-center text-sm text-slate-500">불러오는 중…</p>}>
        <HistoryLoader />
      </Suspense>
    </main>
  );
}
