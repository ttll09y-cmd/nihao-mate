# 니하오 메이트 (nihao-mate) — Claude 작업 지침

한국어 화자를 위한 **무료** 중국어(간체) 학습 PWA. 목표: HSK 4급 합격 + 기초 회화.
보기(한자·병음) · 듣기(TTS) · 말하기(음성인식) · 간격 반복 복습.

## 꼭 지킬 규칙
- **유료 서비스·API 키 금지.** 브라우저 내장 Web Speech API(음성합성/음성인식)와 정적 호스팅(GitHub Pages)만 쓴다. 서버·DB 없음.
- 사용자 데이터는 `localStorage`에만 저장 (로그인 없음). 스키마를 바꾸면 `src/lib/storage.ts`의 버전과 마이그레이션을 함께 수정.
- UI 문구·설명은 **한국어**, 중국어는 **간체 + 성조 병음**. 영어 문구를 화면에 노출하지 않는다.
- 큰 결정(라이브러리 추가, 저장 구조 변경, 호스팅 변경)은 `docs/adr/`에 ADR을 먼저 쓴다 (`/write-adr` 스킬).
- 학습 콘텐츠(단어·회화·발음) 추가는 `/add-content` 스킬 절차를 따른다.
- 커밋 전: `npm run check` (타입체크 + 린트 + 테스트) 통과 필수. 배포 전: `/ship` 스킬.

## 명령어
- `npm run dev` 개발 서버 · `npm run build` 빌드 · `npm test` 테스트 · `npm run check` 전체 검사
- 단어 데이터 재생성: `node scripts/build-vocab.mjs` (원본: `scripts/data/`)
- 사진 번역 글자 인식 파일은 `scripts/copy-ocr.mjs`가 dev/build 전에 `public/ocr/`로 복사 (깃 제외, ADR 0012)

## 구조
- `docs/PRD.md` 요구사항 · `docs/ARCHITECTURE.md` 구조 · `docs/adr/` 결정 기록 · `docs/DESIGN.md` 디자인 시스템
- `src/data/` 학습 콘텐츠(단어 JSON, 회화, 발음, `roleplays.ts` 롤플레이 대본, `exam/` 모의고사 문제은행) · `src/lib/` 음성·복습(SRS)·저장 로직 · `src/pages/` 화면 · `src/components/` 공용 UI
- 라우팅은 GitHub Pages 호환을 위해 `HashRouter`.
- 메뉴 구조는 `src/nav.ts` (GNB 4개 + SNB 탭, ADR 0009). 새 화면은 반드시 기존 GNB 중 하나의 SNB 탭이나 상세 화면으로 넣고, GNB를 늘리지 않는다.
- 30개 넘는 목록은 `components/Pagination.tsx` 사용.
- 목표 로드맵은 `src/data/goals.ts`, 선생님 대사는 `src/data/teacher.ts`.
- 아이콘은 `src/components/Icon.tsx`의 선 아이콘만 쓴다 (내비게이션·제목에 이모지 대신).
- 화면 디자인은 `docs/DESIGN.md` v1.0 규칙(색·글자·간격 토큰, 버튼·카드 규칙, 접근성 체크리스트)을 따른다. 새 색·크기를 임의로 만들지 말고 `src/index.css` 맨 아래 v1.0 토큰·컴포넌트를 쓴다.
- 롤플레이 대본·시험 문제를 추가하면 `src/data/roleplays.test.ts`, `src/lib/exam.test.ts`가 연결·정답 유효성을 검사한다.

## 진행 순서 (이 프로젝트의 합의된 작업 방식)
1) PRD → 2) 아키텍처 + ADR → 3) 하네스 → 4) 디자인 → 5) 빌드. 문서는 모두 저장소에 커밋.
