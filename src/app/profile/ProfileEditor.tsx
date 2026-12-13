'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { BodyInfo } from '@/lib/body/limits';
import { BodyFigure, type BodyFigureProps } from '@/components/body/BodyFigure';
import { BodyInfoForm } from '@/components/body/BodyInfoForm';
import { saveProfile } from './actions';

export function ProfileEditor({ initial }: { initial: BodyInfo | null }) {
  const [preview, setPreview] = useState<BodyFigureProps>(initial ?? {});

  return (
    <main className="w-full max-w-[900px] mx-auto px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 h-10 px-4 border-[1.5px] border-gray-300 rounded-[10px] bg-white text-gray-700 text-[15px] font-semibold hover:border-gray-400 hover:bg-gray-50"
        >
          <span aria-hidden="true">←</span> 나가기
        </Link>
        {!initial && <p className="text-sm text-[#5B7591]">코디 추천을 받으려면 먼저 신체 정보를 저장해 주세요.</p>}
      </div>
      <div className="grid gap-6 items-start md:grid-cols-2">
        <section className="bg-white rounded-2xl shadow-sm px-4 py-6 md:sticky md:top-24">
          <BodyFigure {...preview} />
        </section>
        <section className="bg-white rounded-2xl shadow-sm">
          <BodyInfoForm initialValues={initial} onChange={setPreview} onSubmit={saveProfile} />
        </section>
      </div>
    </main>
  );
}
