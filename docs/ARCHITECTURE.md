# 아키텍처 — 니하오 메이트

## 한눈에 보기
```
┌──────────────────────── 브라우저 (PC / 휴대폰, 크롬 권장) ────────────────────────┐
│  React 19 + TypeScript SPA (Vite 빌드, HashRouter)                                │
│                                                                                    │
│  pages/  Home · Pronunciation · Study · Quiz · Dialogues · Roleplay · Exam · Stats · Dictionary · Settings │
│     │                                                                              │
│  lib/                                                                              │
│   ├─ speech.ts   ── speechSynthesis (TTS, zh-CN)  ┐  Web Speech API (무료, 브라우저 내장) │
│   ├─ recognize.ts── SpeechRecognition (zh-CN)    ┘                                 │
│   ├─ compare.ts  ── 인식 결과 vs 목표 문장 비교 (글자·성조, pinyin-pro)              │
│   ├─ srs.ts      ── 간격 반복(SM-2 간소화) 스케줄 계산 (순수 함수, 테스트)           │
│   └─ storage.ts  ── localStorage 저장/버전 마이그레이션/내보내기                    │
│  data/  vocab.json (HSK1~4) · dialogues.ts · pronunciation.ts  (정적, 번들 포함)     │
│  public/ manifest.webmanifest · sw.js (오프라인 캐시)                               │
└────────────────────────────────────────────────────────────────────────────────────┘
          ▲ 정적 파일만 배포
┌──────────────────────┐   push   ┌────────────────────────┐
│ GitHub repo (main)   │ ───────▶ │ GitHub Actions → Pages │  https://ttll09y-cmd.github.io/nihao-mate/
└──────────────────────┘          └────────────────────────┘
```

- **서버 없음.** 모든 로직은 클라이언트. 데이터는 빌드 시 번들에 포함.
- 단어 데이터 파이프라인: `scripts/data/hsk*.json`(한자·병음, MIT 오픈 데이터) + `scripts/data/ko/*.txt`(한국어 뜻) → `scripts/build-vocab.mjs` → `src/data/vocab.json`.

## 데이터 모델
```ts
Word      { id: string(한자), hanzi, pinyin, ko, level: 1|2|3|4 }
CardState { id, ease: number, interval: number(일), due: string(YYYY-MM-DD), reps, lapses }
Progress  { version, cards: Record<id, CardState>, days: Record<date, {seconds, reviewed, learned}>, settings }
```

## 핵심 흐름
1. **오늘의 학습**: due ≤ 오늘인 카드 + 새 카드(하루 한도, 급수 순) → 카드 화면 → 평가(1~4) → `srs.review()` → 저장.
2. **말하기**: 🎤 → `recognize()` (interimResults, 최대 8초) → 결과 텍스트 → `compare(target, heard)` → 글자별 정오 + 병음 성조 비교 → 점수.
3. **듣기**: `speak(text, {rate})` — zh-CN 음성 우선 선택, 없으면 lang만 지정.
4. **번역** (`/translate`): 음성(`listen({lang})`)·입력 → `lib/translate.ts` 마이메모리 API → 실패 시 앱 문장 유사도 매칭 → 병음·듣기 → `savePhrase()` (문장 저장 + 문장 속 HSK 단어 복습 카드).
5. **사진 번역**: 사진 → 영역 자르기 → `lib/ocr.ts` (tesseract.js 지연 로딩, `public/ocr/` 같은 사이트 파일, 서비스워커 캐시 우선) → 글자 수정 → 4번 번역.

## ADR 목록
- [0001 무료로만 운영 (서버·유료 API 없음)](adr/0001-free-only.md)
- [0002 React + TypeScript + Vite](adr/0002-react-ts-vite.md)
- [0003 음성: 브라우저 Web Speech API](adr/0003-web-speech-api.md)
- [0004 저장: localStorage, 로그인 없음](adr/0004-localstorage.md)
- [0005 배포: GitHub Pages + HashRouter + PWA](adr/0005-github-pages-pwa.md)
- [0006 복습: SM-2 간소화 간격 반복](adr/0006-srs-sm2.md)
- [0007 단어 데이터: 오픈 HSK 목록 + 직접 쓴 한국어 뜻, 병음은 pinyin-pro](adr/0007-content-data.md)
- [0008 v0.2: 저장 구조 v2, 모의고사·롤플레이는 정적 작성 콘텐츠](adr/0008-v2-storage-and-exam-roleplay.md)
- [0009 v0.3: GNB 4개 + SNB, 목표 기반 로드맵, 템플릿형 선생님 페르소나](adr/0009-ia-goals-teacher.md)
- [0010 상황 미션 대본 형식과 난이도 3단계](adr/0010-mission-script-difficulty.md)
- [0011 한↔중 번역: 무료 번역 API + 앱 문장 폴백, 저장 v4](adr/0011-translation.md)
- [0012 사진 번역: 기기 안 글자 인식(tesseract.js)](adr/0012-photo-ocr.md)
