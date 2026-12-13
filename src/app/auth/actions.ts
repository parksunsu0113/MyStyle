'use server';

import { redirect } from 'next/navigation';
import { createServerSupabase } from '@/lib/supabase/server';
import { safeNext } from '@/lib/auth/redirect';

export interface AuthState {
  error: string | null;
  message: string | null;
}

function koreanAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return '이메일 또는 비밀번호가 맞지 않아요.';
  if (m.includes('already registered') || m.includes('already been registered')) return '이미 가입된 이메일이에요. 로그인해 주세요.';
  if (m.includes('email not confirmed')) return '이메일 확인이 아직 안 됐어요. 받은 메일의 링크를 눌러 주세요.';
  if (m.includes('password should be at least')) return '비밀번호는 6자 이상이어야 해요.';
  if (m.includes('rate limit')) return '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.';
  if (m.includes('invalid') && m.includes('email')) return '이메일 형식을 확인해 주세요.';
  return '로그인 처리 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.';
}

function readForm(formData: FormData) {
  return {
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
    next: safeNext(formData.get('next')),
  };
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password, next } = readForm(formData);
  if (!email || !password) return { error: '이메일과 비밀번호를 입력해 주세요.', message: null };
  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: koreanAuthError(error.message), message: null };
  redirect(next);
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readForm(formData);
  if (!email || !password) return { error: '이메일과 비밀번호를 입력해 주세요.', message: null };
  if (password.length < 6) return { error: '비밀번호는 6자 이상이어야 해요.', message: null };
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: koreanAuthError(error.message), message: null };
  if (!data.session) {
    return { error: null, message: '가입 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해 주세요.' };
  }
  redirect('/profile');
}

export async function signOut(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect('/');
}
