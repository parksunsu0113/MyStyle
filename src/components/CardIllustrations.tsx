/**
 * ============================================================================
 * [파일명] src/components/CardIllustrations.tsx
 * [역할] 브랜드 로고 및 홈페이지 5개 카드에 들어가는 SVG 일러스트 아이콘 모음
 * [설명]
 *   - BrandHangerIcon: 상단 STYLE AI 옷걸이 로고 아이콘
 *   - CoordiPinMannequinIcon: 코디 카드(위치 핀 + 마네킹) 일러스트
 *   - HistoryCalendarIcon: 코디기록 카드(달력 + 코디 카드) 일러스트
 *   - PreferenceThumbsIcon: 호불호 카드(좋아요/싫어요 + 하트) 일러스트
 *   - WardrobeClosetIcon: 옷장 카드(옷장 + 옷걸이) 일러스트
 *   - ProfileSettingsIcon: 프로필 카드(사용자 + 설정 톱니바퀴) 일러스트
 * ============================================================================
 */

import React from 'react';

export const BrandHangerIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 28 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M14 5.5C14 3.84315 15.3431 2.5 17 2.5C18.3807 2.5 19.5 3.61929 19.5 5C19.5 6.08535 18.8075 7.0085 17.838 7.35046L14 9L3.5 15.5C2.5 16.1 2.9 17.5 4.1 17.5H23.9C25.1 17.5 25.5 16.1 24.5 15.5L14 9"
      stroke="#5A7592"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CoordiPinMannequinIcon: React.FC = () => (
  <svg
    viewBox="0 0 72 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-16 h-14 mx-auto"
    aria-hidden="true"
  >
    {/* Location pin */}
    <path
      d="M27 46C27 46 14 34.4 14 23C14 15.8203 19.8203 10 27 10C34.1797 10 40 15.8203 40 23C40 34.4 27 46 27 46Z"
      fill="#DCE6F1"
      stroke="#4B5F75"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="27" cy="23" r="4.8" fill="#FFFFFF" stroke="#4B5F75" strokeWidth="1.8" />
    {/* Mannequin / Dress form */}
    <path
      d="M49 17V13.5M47 13.5H51"
      stroke="#4B5F75"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M44 19.5C44 17.8 45.8 17 49 17C52.2 17 54 17.8 54 19.5L53 26.5L56.5 39.5H41.5L45 26.5L44 19.5Z"
      fill="#F1F5F9"
      stroke="#4B5F75"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M45 26.5H53" stroke="#5A7592" strokeWidth="1.6" />
    <path d="M49 39.5V48M44.5 48H53.5" stroke="#4B5F75" strokeWidth="1.8" strokeLinecap="round" />
    {/* Sparkle accent */}
    <path
      d="M58 8L59.2 11.3L62.5 12.5L59.2 13.7L58 17L56.8 13.7L53.5 12.5L56.8 11.3L58 8Z"
      fill="#8FA8C4"
      stroke="#4B5F75"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const HistoryCalendarIcon: React.FC = () => (
  <svg
    viewBox="0 0 72 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-16 h-14 mx-auto"
    aria-hidden="true"
  >
    {/* Calendar base */}
    <rect
      x="13"
      y="14"
      width="38"
      height="32"
      rx="4"
      fill="#FFFFFF"
      stroke="#4B5F75"
      strokeWidth="1.8"
    />
    <path
      d="M13 18C13 15.7909 14.7909 14 17 14H47C49.2091 14 51 15.7909 51 18V23H13V18Z"
      fill="#DCE6F1"
      stroke="#4B5F75"
      strokeWidth="1.8"
    />
    <path
      d="M22 10.5V16.5M32 10.5V16.5M42 10.5V16.5"
      stroke="#4B5F75"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Calendar grid dots */}
    <rect x="19" y="28" width="4" height="4" rx="1" fill="#9BB0C7" />
    <rect x="27" y="28" width="4" height="4" rx="1" fill="#9BB0C7" />
    <rect x="35" y="28" width="4" height="4" rx="1" fill="#9BB0C7" />
    <rect x="19" y="36" width="4" height="4" rx="1" fill="#9BB0C7" />
    <rect x="27" y="36" width="4" height="4" rx="1" fill="#9BB0C7" />
    {/* Saved outfit card overlay */}
    <g transform="rotate(8 50 38)">
      <rect
        x="40"
        y="25"
        width="18"
        height="24"
        rx="3"
        fill="#F8FAFC"
        stroke="#4B5F75"
        strokeWidth="1.8"
      />
      <path
        d="M44.5 31L47 29.5H51L53.5 31L52.5 34H51.5V43H46.5V34H45.5L44.5 31Z"
        fill="#DCE6F1"
        stroke="#4B5F75"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

export const PreferenceThumbsIcon: React.FC = () => (
  <svg
    viewBox="0 0 72 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-16 h-14 mx-auto"
    aria-hidden="true"
  >
    {/* Heart */}
    <path
      d="M46.5 11C44.5 11 43 12.2 42.3 13.4C41.6 12.2 40.1 11 38.1 11C35.3 11 33.3 13.2 33.3 15.9C33.3 20.1 39.4 23.8 42.3 26.2C45.2 23.8 51.3 20.1 51.3 15.9C51.3 13.2 49.3 11 46.5 11Z"
      fill="#B8CCE0"
      stroke="#4B5F75"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    {/* Thumbs Up */}
    <rect
      x="14"
      y="23"
      width="5"
      height="13"
      rx="1.5"
      fill="#DCE6F1"
      stroke="#4B5F75"
      strokeWidth="1.7"
    />
    <path
      d="M19 25L23.5 15.5C24.2 14.2 26.2 14.5 26.5 16C26.7 17.2 26.1 19.5 25.5 21.5H32.5C34.2 21.5 35.3 23 34.9 24.7L33.4 33.2C33.1 34.8 31.7 36 30 36H19V25Z"
      fill="#FFFFFF"
      stroke="#4B5F75"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    {/* Thumbs Down */}
    <rect
      x="53"
      y="30"
      width="5"
      height="13"
      rx="1.5"
      fill="#DCE6F1"
      stroke="#4B5F75"
      strokeWidth="1.7"
    />
    <path
      d="M53 41L48.5 50.5C47.8 51.8 45.8 51.5 45.5 50C45.3 48.8 45.9 46.5 46.5 44.5H39.5C37.8 44.5 36.7 43 37.1 41.3L38.6 32.8C38.9 31.2 40.3 30 42 30H53V41Z"
      fill="#F1F5F9"
      stroke="#4B5F75"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
  </svg>
);

export const WardrobeClosetIcon: React.FC = () => (
  <svg
    viewBox="0 0 72 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-16 h-14 mx-auto"
    aria-hidden="true"
  >
    {/* Closet Outer Box */}
    <rect
      x="16"
      y="10"
      width="40"
      height="40"
      rx="2.5"
      fill="#FFFFFF"
      stroke="#4B5F75"
      strokeWidth="1.8"
    />
    {/* Left side open hanging area */}
    <path d="M35 10V50" stroke="#4B5F75" strokeWidth="1.8" />
    <path d="M16 17H35" stroke="#4B5F75" strokeWidth="1.5" />
    {/* Hanger + Jacket */}
    <path d="M22.5 17C22.5 15.8 23.5 15 25 15C26.5 15 27.5 15.8 27.5 17" stroke="#4B5F75" strokeWidth="1.4" />
    <path
      d="M19.5 22.5L25 19L30.5 22.5L29 28H27.8V39H22.2V28H21L19.5 22.5Z"
      fill="#DCE6F1"
      stroke="#4B5F75"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Right side closed door + drawers */}
    <rect x="35" y="10" width="21" height="24" fill="#F8FAFC" stroke="#4B5F75" strokeWidth="1.8" />
    <path d="M39 20V25" stroke="#4B5F75" strokeWidth="1.8" strokeLinecap="round" />
    {/* Drawers */}
    <rect x="35" y="34" width="21" height="8" fill="#DCE6F1" stroke="#4B5F75" strokeWidth="1.8" />
    <rect x="35" y="42" width="21" height="8" fill="#DCE6F1" stroke="#4B5F75" strokeWidth="1.8" />
    <path d="M43.5 38H47.5M43.5 46H47.5" stroke="#4B5F75" strokeWidth="1.7" strokeLinecap="round" />
    {/* Legs */}
    <path d="M19 50V53M53 50V53" stroke="#4B5F75" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ProfileSettingsIcon: React.FC = () => (
  <svg
    viewBox="0 0 72 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-16 h-14 mx-auto"
    aria-hidden="true"
  >
    {/* User Head */}
    <circle
      cx="32"
      cy="21"
      r="8"
      fill="#DCE6F1"
      stroke="#4B5F75"
      strokeWidth="1.8"
    />
    {/* User Shoulders */}
    <path
      d="M17 45C17 37.8203 22.8203 32 30 32H34C37.5 32 40.7 33.4 43 35.6"
      fill="#F1F5F9"
    />
    <path
      d="M17 45C17 37.8203 22.8203 32 30 32H34C36.8 32 39.4 32.9 41.5 34.4"
      stroke="#4B5F75"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path d="M17 45H40" stroke="#4B5F75" strokeWidth="1.8" strokeLinecap="round" />
    {/* Gear Icon */}
    <g transform="translate(46, 38)">
      <path
        d="M0 -9.5L1.8 -7.2L4.6 -8L5.2 -5.2L8 -4.6L7.2 -1.8L9.5 0L7.2 1.8L8 4.6L5.2 5.2L4.6 8L1.8 7.2L0 9.5L-1.8 7.2L-4.6 8L-5.2 5.2L-8 4.6L-7.2 1.8L-9.5 0L-7.2 -1.8L-8 -4.6L-5.2 -5.2L-4.6 -8L-1.8 -7.2L0 -9.5Z"
        fill="#DCE6F1"
        stroke="#4B5F75"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="0" cy="0" r="3.4" fill="#FFFFFF" stroke="#4B5F75" strokeWidth="1.6" />
    </g>
  </svg>
);
