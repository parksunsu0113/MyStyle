import { Suspense } from 'react';
import { HomeCards } from '@/components/HomeCards';
import { getSessionUser } from '@/lib/auth/session';

async function Greeting() {
  const user = await getSessionUser();
  return <HomeCards userName={user?.email ? `${user.email.split('@')[0]}님` : '방문자님'} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeCards userName="방문자님" />}>
      <Greeting />
    </Suspense>
  );
}
