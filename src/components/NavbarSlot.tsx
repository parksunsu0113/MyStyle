import { getSessionUser } from '@/lib/auth/session';
import { signOut } from '@/app/auth/actions';
import { Navbar } from './Navbar';

/** 로그인 정보를 읽어 Navbar에 넘긴다 (layout에서 Suspense로 감쌈) */
export async function NavbarSlot() {
  const user = await getSessionUser();
  return <Navbar userEmail={user?.email ?? null} signOutAction={signOut} />;
}
