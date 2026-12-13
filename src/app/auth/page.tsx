import { Suspense } from 'react';
import { AuthForm } from './AuthForm';

export default function AuthPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900">STYLE AI 시작하기</h1>
        <p className="mt-2 text-sm text-slate-500">로그인하면 코디 기록과 옷장이 저장돼요.</p>
      </div>
      <Suspense>
        <AuthForm />
      </Suspense>
    </main>
  );
}
