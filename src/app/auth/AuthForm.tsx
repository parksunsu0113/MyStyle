'use client';

import { useActionState, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { signIn, signUp, type AuthState } from './actions';

const initial: AuthState = { error: null, message: null };

export function AuthForm() {
  const next = useSearchParams().get('next') ?? '/';
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  // 실패해도 이메일이 지워지지 않게 직접 들고 있는다 (form action은 끝나면 입력칸을 비움)
  const [email, setEmail] = useState('');
  const [signInState, signInAction, signingIn] = useActionState(signIn, initial);
  const [signUpState, signUpAction, signingUp] = useActionState(signUp, initial);
  const state = mode === 'signin' ? signInState : signUpState;
  const pending = signingIn || signingUp;

  return (
    <div className="w-full max-w-sm bg-white border border-slate-200 rounded-xl shadow-sm p-7">
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-6" role="tablist">
        {(['signin', 'signup'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`py-2 rounded-md text-sm font-medium cursor-pointer transition-colors ${
              mode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {m === 'signin' ? '로그인' : '회원가입'}
          </button>
        ))}
      </div>

      <form action={mode === 'signin' ? signInAction : signUpAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <label className="block">
          <span className="text-sm font-medium text-slate-700">이메일</span>
          <input
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:border-[#5B7591] focus:ring-2 focus:ring-[#5B7591]/15"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">비밀번호</span>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:border-[#5B7591] focus:ring-2 focus:ring-[#5B7591]/15"
          />
          {mode === 'signup' && <span className="mt-1 block text-xs text-slate-500">6자 이상</span>}
        </label>

        {state.error && (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        )}
        {state.message && <p className="text-sm text-emerald-700">{state.message}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full py-2.5 rounded-lg bg-[#5A7592] hover:bg-[#4B6480] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
        >
          {pending ? '처리 중…' : mode === 'signin' ? '로그인' : '가입하기'}
        </button>
      </form>
    </div>
  );
}
