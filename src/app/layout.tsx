/**
 * ============================================================================
 * [파일명] src/app/layout.tsx
 * [역할] Next.js App Router 루트 레이아웃 컴포넌트
 * [설명]
 *   - HTML 메타데이터(제목, 설명, OpenGraph)와 웹 폰트를 설정합니다.
 *   - 모든 페이지에 공통 상단 바(NextAppShell)를 적용합니다.
 * ============================================================================
 */

import type { Metadata } from 'next';
import React from 'react';
import './globals.css';
import { NextAppShell } from '../components/NextAppShell';

export const metadata: Metadata = {
  title: 'STYLE AI — 오늘의 스타일링',
  description: 'AI 맞춤 코디 추천, 코디 아카이브, 스타일 취향 분석 및 스마트 옷장 관리 서비스',
  openGraph: {
    title: 'STYLE AI — 오늘의 스타일링',
    description: 'AI 맞춤 코디 추천, 코디 아카이브, 스타일 취향 분석 및 스마트 옷장 관리 서비스',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
      <body>
        <NextAppShell>{children}</NextAppShell>
      </body>
    </html>
  );
}
