/**
 * 실제 키로 AI를 한 번씩 호출해 본다 (글 1회 + 이미지 1장). 결과 이미지는 scripts/out/ 에 저장.
 * 실행: npm run ai:smoke
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { generateJson } from '../src/lib/ai/text';
import { generateImage } from '../src/lib/ai/image';

async function main() {
  console.log('1) Gemini 글 생성…');
  const text = await generateJson<{ greeting: string }>({
    system: '너는 패션 스타일리스트야.',
    user: '한 문장으로 인사해 줘.',
    schema: { type: 'object', properties: { greeting: { type: 'string' } }, required: ['greeting'] },
  });
  console.log('   OK:', text.greeting);

  console.log('2) Cloudflare 이미지 생성…');
  const img = await generateImage(
    'A featureless smooth light gray fashion mannequin wearing a navy blazer and white trousers, full body head to toe, pure white studio background, 9:16 vertical aspect ratio',
    { width: 576, height: 1024 },
  );
  mkdirSync('scripts/out', { recursive: true });
  writeFileSync('scripts/out/smoke.png', img);
  console.log(`   OK: ${img.length} bytes → scripts/out/smoke.png`);
}

main().catch((e) => {
  console.error('실패:', e.code ?? '', e.message);
  process.exit(1);
});
