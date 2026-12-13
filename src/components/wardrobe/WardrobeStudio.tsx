'use client';

/**
 * 나의 옷장 (조예지 app/page.js 이식)
 * 흐름: + 옷 추가 → 직접 입력 또는 사진 분석 → 확인·수정 → 등록. 목록은 DB(서버)에서 받는다.
 */

import { useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import type { WardrobeItem } from '@/lib/wardrobe/items';
import { ALLOWED_TYPES, MAX_UPLOAD_BYTES, type WardrobeCategory } from '@/lib/wardrobe/upload';
import { downscaleImage } from '@/lib/wardrobe/resize';
import { createSingleFlight } from '@/lib/single-flight';
import { createLatestToken } from '@/lib/latest-token';
import KnownLimits from '@/components/common/KnownLimits';
import { RETRY_HINT, WARDROBE_NOTICES } from '@/lib/notices';

const CATEGORY_OPTIONS: { value: WardrobeCategory; label: string }[] = [
  { value: '상의', label: '상의' },
  { value: '하의', label: '하의' },
  { value: '신발', label: '신발' },
  { value: '기타', label: '기타(장신구 포함)' },
];

type ScanStatus = 'idle' | 'pending' | 'valid' | 'invalid';

export function WardrobeStudio({ items }: { items: WardrobeItem[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [feature, setFeature] = useState('');
  const [category, setCategory] = useState<WardrobeCategory | ''>('');
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [productImage, setProductImage] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scanStatus, setScanStatus] = useState<ScanStatus>('idle');
  const [scanMessage, setScanMessage] = useState('');
  // 네트워크·서버 오류처럼 다시 시도하면 될 수 있는 실패인지 (옷이 아닌 사진 등은 제외)
  const [scanRetryable, setScanRetryable] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [listError, setListError] = useState('');

  const busy = scanning || saving;
  // 빠른 두 번 클릭으로 같은 옷이 두 번 등록되지 않게 즉시 잠근다
  const saveLock = useRef(createSingleFlight());

  // 진행 중인 사진 분석의 번호표. 사진을 다시 고르거나 취소하면 이전 분석 결과는 버린다.
  const scanToken = useRef(createLatestToken());

  function resetForm() {
    scanToken.current.cancel();
    setScanning(false);
    setName('');
    setFeature('');
    setCategory('');
    setOriginalFile(null);
    setPreview('');
    setProductImage(null);
    setScanStatus('idle');
    setScanMessage('');
    setScanRetryable(false);
  }

  // 선택한 사진을 검증한 뒤 서버에서 의류 정보를 분석해 입력한다.
  const scanImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    event.target.value = '';
    if (!picked || busy) return;

    resetForm();
    const token = scanToken.current.next();
    const stale = () => !scanToken.current.isCurrent(token);
    // 사진을 줄이는 동안에도 다른 사진 선택·중복 분석을 막는다
    setScanning(true);
    setScanStatus('pending');
    setScanMessage('사진을 준비하고 있습니다...');

    try {
      // 4MB 넘는 휴대폰 사진은 긴 변 1600px JPG로 줄여서 보낸다 (HEIC는 사파리에서만 변환됨)
      const file = await downscaleImage(picked);
      if (stale()) return;

      if (!(ALLOWED_TYPES as readonly string[]).includes(file.type)) {
        setScanStatus('invalid');
        setScanMessage(
          /\.hei[cf]$/i.test(picked.name)
            ? 'HEIC 사진은 JPG로 바꿔서 올려주세요.'
            : '지원하지 않는 사진 형식입니다. (JPG, PNG, WEBP)',
        );
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setScanStatus('invalid');
        setScanMessage('4MB 이하의 사진을 선택해주세요.');
        return;
      }

      setScanMessage('AI가 의상을 분석하고 이미지를 생성하고 있습니다...');
      setOriginalFile(file);
      setPreview(URL.createObjectURL(file));

      const formData = new FormData();
      formData.append('image', file);
      const response = await fetch('/api/scan', { method: 'POST', body: formData });
      const data = await response.json().catch(() => ({}));
      if (stale()) return;
      if (!response.ok) throw new Error(data.error || '사진 분석에 실패했습니다.');

      if (!data.isClothing) {
        setScanStatus('invalid');
        setScanMessage(data.message || '의상이 아닙니다.');
        setOriginalFile(null);
        return;
      }

      // AI 분석 결과 자동 입력 (사용자가 고칠 수 있음)
      setName(data.name);
      setFeature(data.feature);
      setCategory(data.category);
      setScanStatus('valid');

      if (data.productImage) {
        setProductImage(data.productImage);
        setPreview(data.productImage);
        setScanMessage('AI 의상 분석 및 상품 이미지 생성 완료!');
      } else {
        setScanMessage('AI 분석 완료! 이미지 생성에 실패하여 원본 사진을 사용합니다.');
      }
    } catch (error) {
      if (stale()) return;
      setScanStatus('invalid');
      setScanRetryable(true);
      setOriginalFile(null);
      setScanMessage(error instanceof Error ? error.message : '사진 분석에 실패했습니다.');
    } finally {
      if (!stale()) setScanning(false);
    }
  };

  // 분석 중이거나 필수 입력이 빠진 항목은 등록하지 않는다.
  const addClothes = () => {
    void saveLock.current.run(saveClothes);
  };

  const saveClothes = async () => {
    if (busy || scanStatus === 'invalid' || scanStatus === 'pending') {
      alert('유효한 의상 사진을 등록해주세요.');
      return;
    }
    if (!name.trim() || !feature.trim() || !category) {
      alert('모든 항목을 입력해주세요.');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('feature', feature.trim());
      formData.append('category', category);
      if (originalFile) formData.append('image', originalFile);
      if (productImage) {
        const blob = await (await fetch(productImage)).blob();
        formData.append('productImage', new File([blob], 'product.jpg', { type: 'image/jpeg' }));
      }
      const response = await fetch('/api/wardrobe', { method: 'POST', body: formData });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '옷을 등록하지 못했어요.');
      }
      resetForm();
      setShowForm(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : '옷을 등록하지 못했어요.');
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async (item: WardrobeItem) => {
    if (!window.confirm(`'${item.name}'을(를) 옷장에서 삭제할까요? 사진도 함께 지워지고 되돌릴 수 없어요.`)) return;
    setListError('');
    setDeletingId(item.id);
    try {
      const response = await fetch(`/api/wardrobe?id=${encodeURIComponent(item.id)}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '삭제하지 못했어요.');
      }
      router.refresh();
    } catch (error) {
      setListError(error instanceof Error ? error.message : '삭제하지 못했어요.');
    } finally {
      setDeletingId(null);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 transition focus:border-[#3875b8] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#3875b8]/15 disabled:opacity-60';
  const fileClass =
    'text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200 disabled:opacity-60';

  return (
    <main className="mx-auto w-[92%] max-w-[1120px] py-10">
      {/* 옷장 제목과 옷 등록 화면을 여는 버튼 */}
      <header className="mb-8 flex items-center justify-between border-b border-[#d8e3e7] pb-5">
        <div>
          <h1 className="text-[25px] font-extrabold tracking-tight text-[#162133]">나의 옷장</h1>
          <p className="mt-1 text-sm text-slate-500">옷 사진을 올리면 AI가 이름·특징·종류를 채워 드려요.</p>
        </div>
        <button
          type="button"
          className="rounded-lg bg-[#3b4658] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-px hover:bg-[#252e3d] disabled:opacity-50"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          disabled={busy}
        >
          + 옷 추가
        </button>
      </header>

      <KnownLimits items={WARDROBE_NOTICES} className="mb-6" />

      {showForm && (
        <section className="mx-auto mb-10 max-w-[580px] rounded-2xl border border-[#d8e3e7] bg-white px-8 py-7 shadow-[0_8px_24px_rgba(22,33,51,0.06)]">
          <h2 className="text-[19px] font-bold text-[#162133]">옷 정보 입력</h2>
          <p className="mt-1 text-xs text-slate-400">사진 없이 직접 입력해도 돼요.</p>

          {/* 사진 업로드 */}
          <div className="mt-5 flex flex-col gap-2">
            <label htmlFor="wardrobe-photo" className="text-[13.5px] font-semibold text-slate-800">
              의상 사진 <span className="font-normal text-slate-400">(JPG·PNG·WEBP, 4MB 이하)</span>
            </label>
            <input
              id="wardrobe-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={scanImage}
              disabled={busy}
              className={fileClass}
            />
            <label htmlFor="wardrobe-camera" className="mt-2 text-[13.5px] font-semibold text-slate-800">
              카메라로 촬영
            </label>
            <input
              id="wardrobe-camera"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={scanImage}
              disabled={busy}
              className={fileClass}
            />

            {preview && (
              // blob:/data: URL이라 next/image 대상이 아님
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt="의상 미리보기"
                className="mx-auto my-3 block h-[220px] w-full max-w-[240px] rounded-xl border border-[#d8e3e7] bg-slate-100 object-contain"
              />
            )}

            {scanMessage && (
              <p
                role={scanStatus === 'invalid' ? 'alert' : 'status'}
                className={`rounded-lg p-3 text-sm ${
                  scanStatus === 'invalid' ? 'bg-[#fff0f0] text-[#b33b3b]' : 'bg-[#edf5ff] text-[#3875b8]'
                }`}
              >
                {scanMessage}
                {scanStatus === 'invalid' && scanRetryable && <span className="mt-1 block text-xs opacity-80">{RETRY_HINT}</span>}
              </p>
            )}
          </div>

          {/* 옷 이름 */}
          <div className="mt-5 flex flex-col gap-2">
            <label htmlFor="wardrobe-name" className="text-[13.5px] font-semibold text-slate-800">
              옷 이름
            </label>
            <input
              id="wardrobe-name"
              type="text"
              placeholder="옷 이름을 입력하세요."
              value={name}
              maxLength={100}
              onChange={(e) => setName(e.target.value)}
              disabled={busy}
              className={inputClass}
            />
          </div>

          {/* 옷 특징 */}
          <div className="mt-5 flex flex-col gap-2">
            <label htmlFor="wardrobe-feature" className="text-[13.5px] font-semibold text-slate-800">
              옷의 특징
            </label>
            <textarea
              id="wardrobe-feature"
              placeholder="옷의 특징을 입력하세요."
              value={feature}
              maxLength={1000}
              onChange={(e) => setFeature(e.target.value)}
              disabled={busy}
              className={`${inputClass} h-24 resize-y leading-relaxed`}
            />
          </div>

          {/* 옷 종류 */}
          <fieldset className="mt-5">
            <legend className="mb-2 text-[13.5px] font-semibold text-slate-800">옷 종류</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-[13.5px] font-medium text-slate-500 transition has-[:checked]:border-[#3875b8] has-[:checked]:bg-[#eff6ff] has-[:checked]:font-semibold has-[:checked]:text-[#3875b8]"
                >
                  <input
                    type="radio"
                    name="category"
                    value={opt.value}
                    checked={category === opt.value}
                    onChange={() => setCategory(opt.value)}
                    disabled={busy}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-7 flex justify-end gap-2.5">
            <button
              type="button"
              className="rounded-lg border border-slate-300 bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 disabled:opacity-50"
              disabled={busy}
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
            >
              취소
            </button>
            <button
              type="button"
              className="rounded-lg bg-[#3b4658] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#252e3d] disabled:cursor-not-allowed disabled:opacity-50"
              onClick={addClothes}
              disabled={busy || scanStatus === 'invalid' || scanStatus === 'pending'}
            >
              {scanning ? 'AI 분석 중...' : saving ? '등록 중...' : '옷 추가하기'}
            </button>
          </div>
        </section>
      )}

      {listError && (
        <p role="alert" className="mb-4 rounded-lg bg-[#fff0f0] p-3 text-sm text-[#b33b3b]">
          {listError}
          <span className="mt-1 block text-xs opacity-80">{RETRY_HINT}</span>
        </p>
      )}

      {items.length === 0 && !showForm ? (
        <div className="rounded-2xl border border-dashed border-[#d8e3e7] bg-white px-6 py-16 text-center">
          <p className="text-sm font-semibold text-slate-700">아직 등록한 옷이 없어요.</p>
          <p className="mt-1 text-xs text-slate-400">‘+ 옷 추가’로 첫 옷을 등록해 보세요.</p>
        </div>
      ) : (
        /* 등록한 옷 목록 */
        <section className="grid grid-cols-1 gap-4 min-[451px]:grid-cols-2 min-[701px]:grid-cols-3 min-[701px]:gap-[22px]">
          {items.map((item) => (
            <article
              key={item.id}
              className={`flex flex-col overflow-hidden rounded-[14px] border border-[#d8e3e7] bg-white p-5 shadow-[0_4px_12px_rgba(22,33,51,0.04)] transition [overflow-wrap:anywhere] hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(22,33,51,0.09)] ${
                deletingId === item.id ? 'opacity-50' : ''
              }`}
            >
              {item.imageUrl ? (
                // 서명 URL(1시간)이라 next/image 최적화 대상에서 제외
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="mb-3 block h-60 w-full rounded-lg bg-slate-100 object-contain"
                />
              ) : (
                <div className="mb-3 flex h-60 w-full items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                  사진 없음
                </div>
              )}
              <h3 className="mb-2 text-[17px] font-bold text-slate-800">{item.name}</h3>
              <p className="mb-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-500">{item.feature}</p>
              <div className="mt-auto flex items-center justify-between">
                <span className="rounded-full bg-[#e8f1f3] px-3 py-1 text-xs font-semibold text-slate-700">
                  {item.category === '기타' ? '기타(장신구 포함)' : item.category}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item)}
                  disabled={deletingId !== null}
                  aria-label={`${item.name} 삭제`}
                  className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  삭제
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
