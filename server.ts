/**
 * [파일 역할] AI 코디 추천 백엔드 서버 (API 라우트: POST /api/coordinate)
 * - 1) 프론트에서 장소명/카테고리/신체 정보(미입력 시 평균 체형 자동 적용)를 전달받습니다.
 * - 2) xAI Grok API를 호출해 장소 TPO에 맞는 코디 추천과 영문 마네킹 프롬프트를 생성합니다.
 * - 3) Cloudflare Workers AI(FLUX)를 호출해 9:16 마네킹 착장 이미지를 생성하고 Base64로 반환합니다.
 */

import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  AppliedBodySpec,
  CoordinateRequestBody,
  GenderOption,
  OutfitRecommendation,
} from './src/types/coordinate.js';

dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_XAI_MODEL = process.env.GROK_MODEL || process.env.XAI_MODEL || 'grok-4.3';

/**
 * 성별/키/몸무게 미입력 시 기본 평균 체형을 자동으로 채워주는 함수
 * - 남성 기본: 174cm / 72kg, 여성 기본: 161cm / 56kg, 미선택(중성 평균): 167cm / 64kg
 */

function resolveBodySpec(
  genderInput?: string,
  heightInput?: number | string | null,
  weightInput?: number | string | null
): { ok: true; spec: AppliedBodySpec; buildEn: string; genderEn: string } | { ok: false; message: string } {
  const gender: GenderOption =
    genderInput === 'male' || genderInput === 'female' ? genderInput : 'unselected';

  const defaults: Record<GenderOption, { height: number; weight: number; label: string; genderEn: string }> = {
    male: { height: 174, weight: 72, label: '남성', genderEn: 'male' },
    female: { height: 161, weight: 56, label: '여성', genderEn: 'female' },
    unselected: {
      height: 167,
      weight: 64,
      label: '중성 평균(미선택)',
      genderEn: 'androgynous neutral',
    },
  };

  const parseOptionalNumber = (
    raw: number | string | null | undefined,
    min: number,
    max: number,
    fieldName: string
  ): { valid: boolean; value: number | null; error?: string } => {
    if (raw === undefined || raw === null || String(raw).trim() === '') {
      return { valid: true, value: null };
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
      return {
        valid: false,
        value: null,
        error: `${fieldName}는 ${min}~${max} 범위의 숫자로 입력해 주세요.`,
      };
    }
    return { valid: true, value: Math.round(parsed) };
  };

  const parsedHeight = parseOptionalNumber(heightInput, 100, 240, '키(cm)');
  if (!parsedHeight.valid) {
    return { ok: false, message: parsedHeight.error! };
  }

  const parsedWeight = parseOptionalNumber(weightInput, 25, 220, '몸무게(kg)');
  if (!parsedWeight.valid) {
    return { ok: false, message: parsedWeight.error! };
  }

  const base = defaults[gender];
  const height = parsedHeight.value ?? base.height;
  const weight = parsedWeight.value ?? base.weight;
  const isDefaultApplied = parsedHeight.value === null || parsedWeight.value === null;

  const heightMeters = height / 100;
  const bmi = weight / (heightMeters * heightMeters);

  let buildEn = 'well-proportioned balanced build';
  if (gender === 'unselected' && isDefaultApplied && parsedHeight.value === null && parsedWeight.value === null) {
    buildEn = 'androgynous neutral body with balanced proportions';
  } else if (bmi < 19) {
    buildEn = 'slender and lean build';
  } else if (bmi < 23.5) {
    buildEn = gender === 'unselected' ? 'androgynous neutral balanced build' : 'balanced natural build';
  } else if (bmi < 27) {
    buildEn = 'solid athletic broad-shouldered build';
  } else {
    buildEn = 'sturdy full-bodied build';
  }

  const bodyNote = isDefaultApplied
    ? `${base.label} 기본 평균 체형(${height}cm / ${weight}kg) 자동 적용`
    : `사용자 입력 체형(${height}cm / ${weight}kg · ${base.label}) 적용`;

  return {
    ok: true,
    spec: {
      gender,
      genderLabel: base.label,
      height,
      weight,
      isDefaultApplied,
      bodyNote,
    },
    buildEn,
    genderEn: base.genderEn,
  };
}

function buildMannequinFallbackPrompt(
  rec: OutfitRecommendation,
  spec: AppliedBodySpec,
  buildEn: string,
  genderEn: string
): string {
  const prompt = `${spec.height}cm, ${spec.weight}kg ${genderEn} fashion mannequin, ${buildEn}, standing upright in a front-facing A-pose full-body stance. Wearing outfit: top is ${rec.top}, bottom is ${rec.bottom}, outerwear is ${rec.outer}, footwear is ${rec.shoes}, accessories include ${rec.accessories}. Wearing fit rule: top hem is strictly untucked and never tucked into pants (no tuck-in, untucked), hanging naturally outside below the waist line. Style: minimal fashion lookbook, realistic studio product photography. Express natural body proportions and realistic garment drape. Smooth featureless light-gray tone fashion mannequin without facial features, clean pure white studio background, soft diffused studio lighting, subtle soft shadow beneath feet, high-resolution reference image, 9:16 vertical aspect ratio, head-to-toe full body comfortably framed inside vertical canvas.`;
  return prompt.slice(0, 1500);
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // [진단용 API] 키 값 자체는 노출하지 않고 설정 여부와 사용 가능한 모델 목록만 반환
  app.get('/api/health', async (_req: Request, res: Response) => {
    const xaiOrGrokKey = (process.env.XAI_API_KEY || process.env.GROK_API_KEY || '').trim();
    const groqKey = (process.env.GROQ_API_KEY || '').trim();
    const llmKey = xaiOrGrokKey || groqKey;
    const isGroq = !xaiOrGrokKey || llmKey.startsWith('gsk_');
    const modelsUrl = isGroq
      ? 'https://api.groq.com/openai/v1/models'
      : 'https://api.x.ai/v1/models';

    let availableModels: string[] = [];
    let modelFetchStatus: number | null = null;
    if (llmKey) {
      try {
        const mr = await fetch(modelsUrl, {
          headers: { Authorization: `Bearer ${llmKey}` },
        });
        modelFetchStatus = mr.status;
        if (mr.ok) {
          const mj = (await mr.json()) as { data?: Array<{ id?: string }> };
          availableModels = (mj.data || [])
            .map((m) => m.id || '')
            .filter(Boolean)
            .slice(0, 20);
        }
      } catch {
        modelFetchStatus = 0;
      }
    }

    const rawCfId = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
    const rawCfToken = (process.env.CLOUDFLARE_API_TOKEN || '').trim();
    let cfVerifyStatus: number | null = null;
    let cfVerifyResult: string | null = null;
    let cfAccountsStatus: number | null = null;

    if (rawCfToken) {
      try {
        const vr = await fetch('https://api.cloudflare.com/client/v4/user/tokens/verify', {
          headers: { Authorization: `Bearer ${rawCfToken}` },
        });
        cfVerifyStatus = vr.status;
        const vj = (await vr.json().catch(() => null)) as {
          result?: { status?: string };
          errors?: Array<{ message?: string }>;
        } | null;
        cfVerifyResult = vj?.result?.status || vj?.errors?.[0]?.message || null;
      } catch {
        cfVerifyStatus = 0;
      }

      try {
        const ar = await fetch('https://api.cloudflare.com/client/v4/accounts', {
          headers: { Authorization: `Bearer ${rawCfToken}` },
        });
        cfAccountsStatus = ar.status;
      } catch {
        cfAccountsStatus = 0;
      }
    }

    const kakaoViteKey = (process.env.VITE_KAKAO_MAP_JS_KEY || '').trim();
    const kakaoNextKey = (process.env.NEXT_PUBLIC_KAKAO_MAP_JS_KEY || '').trim();
    const kakaoKey = kakaoViteKey || kakaoNextKey;
    let kakaoSdkProbeStatus: number | null = null;
    if (kakaoKey) {
      try {
        const kr = await fetch(
          `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(kakaoKey)}&libraries=services&autoload=false`,
          {
            headers: {
              Referer:
                process.env.APP_URL ||
                'https://ais-dev-2tclyaohhymiiccnpx4xuo-548362407845.asia-northeast1.run.app/',
            },
          }
        );
        kakaoSdkProbeStatus = kr.status;
      } catch {
        kakaoSdkProbeStatus = 0;
      }
    }

    res.json({
      hasLlmKey: Boolean(llmKey),
      llmProvider: llmKey ? (isGroq ? 'groq' : 'xai') : 'none',
      modelFetchStatus,
      availableModels,
      hasCloudflareId: Boolean(rawCfId),
      cfIdIsHex32: /^[a-f0-9]{32}$/i.test(rawCfId),
      cfIdLength: rawCfId.length,
      hasCloudflareToken: Boolean(rawCfToken),
      cfTokenLength: rawCfToken.length,
      cfVerifyStatus,
      cfVerifyResult,
      cfAccountsStatus,
      hasKakaoKey: Boolean(kakaoKey),
      kakaoEnvName: kakaoViteKey
        ? 'VITE_KAKAO_MAP_JS_KEY'
        : kakaoNextKey
          ? 'NEXT_PUBLIC_KAKAO_MAP_JS_KEY'
          : 'none',
      kakaoKeyLength: kakaoKey.length,
      kakaoSdkProbeStatus,
    });
  });

  // [API 엔드포인트] 장소 기반 AI 코디 텍스트 추천 + 마네킹 이미지 생성
  app.post('/api/coordinate', async (req: Request, res: Response) => {
    try {
      const body = (await req.body ?? {}) as CoordinateRequestBody;
      const placeName = typeof body.placeName === 'string' ? body.placeName.trim() : '';
      const categoryName =
        typeof body.categoryName === 'string' && body.categoryName.trim()
          ? body.categoryName.trim().slice(0, 120)
          : '일반 장소';

      if (!placeName || placeName.length > 120) {
        res.status(400).json({
          error: '유효한 장소명(placeName)을 선택하거나 입력해 주세요.',
        });
        return;
      }

      const bodyResult = resolveBodySpec(body.gender, body.height, body.weight);
      if (!bodyResult.ok) {
        res.status(400).json({ error: bodyResult.message });
        return;
      }

      const xaiOrGrokKey = (
        process.env.XAI_API_KEY ||
        process.env.GROK_API_KEY ||
        ''
      ).trim();
      const groqKey = (process.env.GROQ_API_KEY || '').trim();
      const apiKey = xaiOrGrokKey || groqKey;

      if (!apiKey) {
        res.status(503).json({
          error:
            'XAI_API_KEY, GROK_API_KEY 또는 GROQ_API_KEY 환경변수가 설정되지 않았습니다. Settings > Secrets(또는 .env.local)에서 API 키를 확인해 주세요.',
        });
        return;
      }

      const isGroq = !xaiOrGrokKey || apiKey.startsWith('gsk_');
      const baseUrl = isGroq ? 'https://api.groq.com/openai/v1' : 'https://api.x.ai/v1';
      const chatEndpoint = `${baseUrl}/chat/completions`;
      let chatModel = isGroq
        ? process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'
        : DEFAULT_XAI_MODEL;

      const systemPrompt = `당신은 장소의 TPO(시간, 장소, 상황, 활동성, 분위기)와 신체 비율을 분석해 최적의 패션 코디를 제안하는 시니어 패션 스타일리스트이자 이미지 프롬프트 엔지니어입니다.
반드시 유효한 JSON 객체(json object)만 출력하고 마크다운 코드블록이나 부가 설명을 붙이지 마세요.

[출력 JSON 스키마]
{
  "recommendation": {
    "top": "상의 아이템 추천 (한국어, 색상·소재·실루엣 포함)",
    "bottom": "하의 아이템 추천 (한국어)",
    "outer": "겉옷 아이템 추천 (한국어, 필요 없으면 '없음(단독 착용)' 또는 가벼운 아우터)",
    "shoes": "신발 아이템 추천 (한국어)",
    "accessories": "가방/모자/액세서리 추천 (한국어)",
    "reason": "장소 TPO와 체형을 반영한 추천 이유 (한국어 2~3문장)"
  },
  "imagePromptEn": "1500자 이내의 Cloudflare FLUX용 영문 마네킹 이미지 프롬프트"
}

[imagePromptEn 작성 규칙]
1. 아래 한국어 마네킹 기준 템플릿의 대괄호([ ])를 추천한 의상과 신체 스펙으로 채운 뒤, Cloudflare FLUX(@cf/black-forest-labs/flux-1-schnell) 모델이 가장 정확히 렌더링할 수 있는 자연스러운 영문 프롬프트(1500자 이내)로 작성하세요.
2. 기준 템플릿:
"[키]cm, [몸무게]kg [성별] 마네킹, [체형 특징] 체형, [포즈: A포즈로 정면에 서 있는 전신 모습].
착장: 상의는 [상의], 하의는 [하의], 겉옷은 [겉옷], 신발은 [신발], 장신구는 [장신구] 착용.
착용 방식: 상의 밑단은 바지 안에 절대 넣어 입지 않고(no tuck-in, untucked), 허리선 아래로 자연스럽게 밖으로 빼서 착용.
스타일: [스타일: 예) 미니멀 패션 룩북, 사실적인 스튜디오 제품 사진 스타일].
신체 사이즈와 의상 핏이 자연스럽게 드러나도록 표현. 얼굴 이목구비가 없는 매끈한 라이트 그레이 톤의 패션 마네킹, 깔끔한 순백색 스튜디오 배경, 부드러운 스튜디오 조명, 발밑에 은은한 그림자, 고해상도 참고용 이미지.
이미지 비율: 9:16 세로 비율 (9:16 vertical aspect ratio), 머리부터 발끝까지 전신이 세로 화면 안에 여유 있게 들어오는 구도"
3. imagePromptEn에는 반드시 "no tuck-in, untucked", "featureless smooth light gray fashion mannequin", "pure white studio background", "9:16 vertical aspect ratio", "full body head to toe" 개념이 포함되어야 합니다.`;

      const userPrompt = `장소명: ${placeName}
장소 카테고리: ${categoryName}
적용 신체 정보:
- 성별: ${bodyResult.spec.genderLabel} (${bodyResult.genderEn})
- 키: ${bodyResult.spec.height}cm
- 몸무게: ${bodyResult.spec.weight}kg
- 체형 영문 묘사: ${bodyResult.buildEn}

이 장소의 분위기, 동선, 활동성에 딱 맞는 JSON 객체(recommendation, imagePromptEn)를 생성해 주세요.`;

      const callChatCompletion = async (modelId: string, useJsonFormat = true) =>
        fetch(chatEndpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: modelId,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            ...(useJsonFormat ? { response_format: { type: 'json_object' } } : {}),
            temperature: 0.7,
          }),
        });

      const pickPreferredModel = (ids: string[], exclude?: string): string | undefined => {
        const pool = ids.filter((id) => id !== exclude);
        const patterns = [
          /grok-4/i,
          /grok-3/i,
          /llama-3\.3/i,
          /llama-3\.1/i,
          /gpt-oss-120b/i,
          /gpt-oss-20b/i,
          /qwen/i,
        ];
        for (const p of patterns) {
          const hit = pool.find((id) => p.test(id));
          if (hit) return hit;
        }
        return pool[0];
      };

      // 1단계: Grok / Groq API 호출 (모델 404 시 /models에서 활성 모델 자동 탐색, 400 시 json_object 없이 재시도)
      let grokResponse = await callChatCompletion(chatModel, true);

      if (grokResponse.status === 404) {
        const modelsRes = await fetch(`${baseUrl}/models`, {
          headers: { Authorization: `Bearer ${apiKey}` },
        }).catch(() => null);

        if (modelsRes && modelsRes.ok) {
          const modelsData = (await modelsRes.json()) as {
            data?: Array<{ id?: string }>;
          };
          const candidates = (modelsData.data || [])
            .map((m) => m.id || '')
            .filter(
              (id) =>
                id &&
                !/whisper|tts|guard|embed|vision|orpheus|playai|distil/i.test(id)
            );
          const preferred = pickPreferredModel(candidates, chatModel);

          if (preferred) {
            chatModel = preferred;
            grokResponse = await callChatCompletion(chatModel, true);
          }
        }
      }

      if (grokResponse.status === 400) {
        grokResponse = await callChatCompletion(chatModel, false);
      }

      if (!grokResponse.ok) {
        const errText = await grokResponse.text().catch(() => '');
        res.status(502).json({
          error: `Grok AI 요청에 실패했습니다. (HTTP ${grokResponse.status}, model=${chatModel})`,
          details: errText.slice(0, 300),
        });
        return;
      }

      const grokJson = (await grokResponse.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawContent = (grokJson.choices?.[0]?.message?.content ?? '').trim();
      if (!rawContent) {
        res.status(502).json({ error: 'Grok AI로부터 유효한 코디 응답을 받지 못했습니다.' });
        return;
      }

      // <think> 추론 블록이나 마크다운 코드펜스 제거 후 JSON 객체 추출
      const withoutThink = rawContent.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
      const cleanedJson = withoutThink
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      let parsed: { recommendation: OutfitRecommendation; imagePromptEn: string };
      try {
        const firstBrace = cleanedJson.indexOf('{');
        const lastBrace = cleanedJson.lastIndexOf('}');
        const jsonSlice =
          firstBrace !== -1 && lastBrace > firstBrace
            ? cleanedJson.slice(firstBrace, lastBrace + 1)
            : cleanedJson;
        parsed = JSON.parse(jsonSlice) as {
          recommendation: OutfitRecommendation;
          imagePromptEn: string;
        };
      } catch {
        res.status(502).json({ error: 'Grok AI 코디 응답 JSON 파싱에 실패했습니다.' });
        return;
      }

      const recommendation: OutfitRecommendation = {
        top: parsed.recommendation?.top || '오버핏 코튼 크루넥 티셔츠',
        bottom: parsed.recommendation?.bottom || '세미 와이드 치노 팬츠',
        outer: parsed.recommendation?.outer || '라이트웨이트 집업 블루종',
        shoes: parsed.recommendation?.shoes || '로우탑 레더 스니커즈',
        accessories: parsed.recommendation?.accessories || '미니멀 나일론 크로스백',
        reason:
          parsed.recommendation?.reason ||
          `${placeName}의 분위기와 활동성에 맞춰 편안하면서도 균형 잡힌 실루엣으로 구성했습니다.`,
      };

      const imagePromptEn = (
        parsed.imagePromptEn?.trim() ||
        buildMannequinFallbackPrompt(
          recommendation,
          bodyResult.spec,
          bodyResult.buildEn,
          bodyResult.genderEn
        )
      ).slice(0, 1500);

      // 2단계: Cloudflare Workers AI(FLUX)로 9:16 마네킹 이미지 생성 요청
      let cfAccountId = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
      const cfApiToken = (process.env.CLOUDFLARE_API_TOKEN || '')
        .replace(/^Bearer\s+/i, '')
        .trim();

      if (!cfAccountId || !cfApiToken) {
        res.status(503).json({
          error:
            'CLOUDFLARE_ACCOUNT_ID 또는 CLOUDFLARE_API_TOKEN 환경변수가 설정되지 않아 마네킹 이미지를 생성할 수 없습니다.',
          code: 'CLOUDFLARE_CONFIG_MISSING',
          recommendation,
          appliedBodySpec: bodyResult.spec,
          imagePromptEn,
        });
        return;
      }

      // Account ID가 32자리 16진수가 아니라 계정 이름(예: "...'s Account")으로 입력된 경우 API로 실제 ID 자동 조회 시도
      if (!/^[a-f0-9]{32}$/i.test(cfAccountId)) {
        try {
          const accRes = await fetch('https://api.cloudflare.com/client/v4/accounts', {
            headers: { Authorization: `Bearer ${cfApiToken}` },
          });
          if (accRes.ok) {
            const accJson = (await accRes.json()) as {
              result?: Array<{ id?: string; name?: string }>;
            };
            const accounts = accJson.result || [];
            const matched =
              accounts.find((a) => a.name?.toLowerCase() === cfAccountId.toLowerCase()) ||
              accounts[0];
            if (matched?.id && /^[a-f0-9]{32}$/i.test(matched.id)) {
              cfAccountId = matched.id;
            }
          }
        } catch {
          // 조회 실패 시 아래 유효성 안내로 처리
        }
      }

      if (!/^[a-f0-9]{32}$/i.test(cfAccountId)) {
        res.status(400).json({
          error:
            "CLOUDFLARE_ACCOUNT_ID 값이 올바른 32자리 영문+숫자 ID가 아닙니다. 현재 계정 이름('" +
            cfAccountId +
            "')이 입력되어 있습니다. Cloudflare 대시보드 URL(dash.cloudflare.com/<32자리ID>) 또는 Workers AI 페이지의 Account ID를 넣어주세요.",
          recommendation,
          appliedBodySpec: bodyResult.spec,
          imagePromptEn,
        });
        return;
      }

      const cfEndpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
        cfAccountId
      )}/ai/run/@cf/black-forest-labs/flux-1-schnell`;

      const cfResponse = await fetch(cfEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfApiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: imagePromptEn,
          steps: 4,
        }),
      });

      const contentType = cfResponse.headers.get('content-type') || '';

      if (!cfResponse.ok) {
        const errText = await cfResponse.text().catch(() => '');
        const authHint =
          cfResponse.status === 401
            ? 'Cloudflare 대시보드 > 내 프로필(My Profile) > API 토큰(API Tokens)에서 "Workers AI" 템플릿 또는 "Account > Workers AI > Edit" 권한으로 새로 발급한 User API Token을 넣어주세요. (Account API Token이나 권한 없는 토큰이면 401 오류가 발생합니다.)'
            : `Cloudflare 이미지 생성 요청에 실패했습니다. (HTTP ${cfResponse.status})`;
        res.status(502).json({
          error: authHint,
          details: errText.slice(0, 300),
          recommendation,
          appliedBodySpec: bodyResult.spec,
          imagePromptEn,
        });
        return;
      }

      let rawBase64 = '';
      if (contentType.includes('application/json')) {
        const cfJson = (await cfResponse.json()) as {
          success?: boolean;
          result?: { image?: string };
          errors?: Array<{ message?: string }>;
        };
        if (cfJson.success === false || !cfJson.result?.image) {
          res.status(502).json({
            error:
              cfJson.errors?.[0]?.message ||
              'Cloudflare Workers AI 응답에 이미지 데이터가 포함되지 않았습니다.',
            recommendation,
            appliedBodySpec: bodyResult.spec,
            imagePromptEn,
          });
          return;
        }
        rawBase64 = cfJson.result.image.replace(/^data:image\/\w+;base64,/, '').trim();
      } else {
        const arrayBuf = await cfResponse.arrayBuffer();
        rawBase64 = Buffer.from(arrayBuf).toString('base64');
      }

      if (!rawBase64 || !/^[A-Za-z0-9+/=]+$/.test(rawBase64)) {
        res.status(502).json({
          error: '생성된 이미지 데이터의 Base64 형식이 올바르지 않습니다.',
          recommendation,
          appliedBodySpec: bodyResult.spec,
          imagePromptEn,
        });
        return;
      }

      res.json({
        recommendation,
        imageBase64: `data:image/jpeg;base64,${rawBase64}`,
        appliedBodySpec: bodyResult.spec,
        imagePromptEn,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '코디 생성 중 알 수 없는 서버 오류가 발생했습니다.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
