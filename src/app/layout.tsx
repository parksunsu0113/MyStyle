import type { Metadata } from 'next';
import './globals.css';
import { Suspense } from 'react';
import { Navbar } from '@/components/Navbar';
import { NavbarSlot } from '@/components/NavbarSlot';

export const metadata: Metadata = {
  title: 'STYLE AI — 오늘의 스타일링',
  description: 'AI 맞춤 코디 추천, 코디 아카이브, 스타일 취향 분석 및 스마트 옷장 관리 서비스',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <Suspense fallback={<Navbar userEmail={null} />}>
          <NavbarSlot />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
