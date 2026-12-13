import { Suspense } from 'react';
import { requireUser } from '@/lib/auth/session';
import { getProfileWith } from '@/lib/profile';
import { ProfileEditor } from './ProfileEditor';

async function ProfileLoader() {
  const { supabase, user } = await requireUser('/profile');
  const profile = await getProfileWith(supabase, user.id);
  return <ProfileEditor initial={profile} />;
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<main className="flex-1 grid place-items-center text-sm text-slate-500">불러오는 중…</main>}>
      <ProfileLoader />
    </Suspense>
  );
}
