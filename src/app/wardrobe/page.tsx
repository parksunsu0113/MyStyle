import { Suspense } from 'react';
import { requireUser } from '@/lib/auth/session';
import { listWardrobeWith } from '@/lib/wardrobe/items';
import { WardrobeStudio } from '@/components/wardrobe/WardrobeStudio';

async function WardrobeLoader() {
  const { supabase } = await requireUser('/wardrobe');
  const items = await listWardrobeWith(supabase);
  return <WardrobeStudio items={items} />;
}

export default function WardrobePage() {
  return (
    <Suspense fallback={<main className="flex-1 grid place-items-center text-sm text-slate-500">불러오는 중…</main>}>
      <WardrobeLoader />
    </Suspense>
  );
}
