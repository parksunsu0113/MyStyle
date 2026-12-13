import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth/session';
import { getProfileWith } from '@/lib/profile';
import { CoordiStudio } from '@/components/coordi/CoordiStudio';

async function CoordiLoader() {
  const { supabase, user } = await requireUser('/coordi');
  const profile = await getProfileWith(supabase, user.id);
  if (!profile) redirect('/profile');
  const genderLabel = profile.gender === 'male' ? '남성' : '여성';
  return <CoordiStudio bodyLabel={`${genderLabel} · ${profile.height}cm · ${profile.weight}kg`} />;
}

export default function CoordiPage() {
  return (
    <Suspense fallback={<main className="flex-1 grid place-items-center text-sm text-slate-500">불러오는 중…</main>}>
      <CoordiLoader />
    </Suspense>
  );
}
