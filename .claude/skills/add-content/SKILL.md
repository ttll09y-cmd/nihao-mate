---
name: add-content
description: 단어·회화·발음 학습 콘텐츠를 추가하거나 고칠 때 사용
---
# 학습 콘텐츠 추가 절차

1. 어떤 콘텐츠인지 확인한다.
   - 단어: `scripts/data/ko/<HSK급>.txt` 에 `한자:한국어 뜻` 한 줄 추가 → `node scripts/build-vocab.mjs` 로 `src/data/vocab.json` 재생성.
   - 회화: `src/data/dialogues.ts` 에 `Dialogue` 객체 추가 (id, 급수, 제목, 줄마다 화자·한자·한국어 뜻). 병음은 `pinyin-pro`로 자동 생성되므로 직접 쓰지 않는다.
   - 발음: `src/data/pronunciation.ts` (성조·성모·운모 예시).
   - 롤플레이: `src/data/roleplays.ts` 에 노드-선택지 대본 추가. 모든 `next` 가 존재하고, 사이클 없이 `end` 노드로 끝나야 함.
   - 모의고사: `src/data/exam/{listening,reading,writing}.ts` 문제은행에 추가. 문항마다 `ko`(해석)·`explain`(해설) 필수, 선택지는 4개.
2. 규칙: 간체만, 뜻은 짧은 한국어(쉼표로 2개까지), HSK 급수 범위 밖 단어는 회화에 최소화.
3. `npm run check` 로 데이터 검증 테스트(`src/data/*.test.ts`) 통과 확인.
4. 커밋 메시지: `content: <무엇을> 추가`.
