# 니하오 메이트 🇨🇳 — 무료 중국어 학습 웹앱

**보고 · 듣고 · 말하며** 배우는 HSK 1~4급 중국어(간체). 한국어 설명, 운영비 0원.

👉 **앱 열기: https://ttll09y-cmd.github.io/nihao-mate/** (크롬 권장 · 휴대폰에서는 "홈 화면에 추가"로 앱처럼 설치)

## 기능
- 🗣️ **발음 기초**: 성조 4+경성, 성모·운모 소리표, 성조 조합 17개, 성조 변화 규칙
- 🃏 **오늘의 학습**: HSK 1~4급 단어 1,193개 플래시카드 + 간격 반복(Anki 방식) 복습
- 🎤 **말하기 채점**: 음성인식으로 내 발음을 글자·성조 단위로 비교해 점수와 피드백
- 💬 **회화 32편**: 상황별 대화 듣기(전체/한 줄/느리게) + 한 줄씩 따라 말하기
- 🎭 **상황 롤플레이 6개**: AI 없이 분기형 대본으로, 내 대답을 말하면 대화가 이어짐 (별점)
- 📝 **HSK 4급 모의고사**: 듣기·독해·쓰기 28문항, 30분 타이머, 영역별 100점·180점 합격선, 문항별 해설
- 📊 **학습 통계**: 30일 학습 시간, 정답률, 말하기 평균, 7일 복습 예정, 시험 점수 기록
- 🎯 **퀴즈**: 뜻 고르기 / 듣고 한자 고르기
- 📖 **사전**: 한자·병음·한국어로 검색
- 📈 하루 20분 목표, 연속 학습일, 급수별 진도 · 기록 내보내기/가져오기
- 📱 PC(사이드바)·모바일(하단 탭) 반응형, 다크 모드

## 개발
```bash
npm install
npm run dev      # 개발 서버
npm run check    # 타입체크 + 린트 + 테스트
npm run build    # 배포용 빌드
```
`main`에 push하면 GitHub Actions가 GitHub Pages로 자동 배포합니다.

## 문서
[PRD](docs/PRD.md) · [아키텍처](docs/ARCHITECTURE.md) · [ADR](docs/adr/) · [디자인](docs/DESIGN.md) · Claude 작업 지침: [CLAUDE.md](CLAUDE.md)

## 라이선스·출처
단어 한자·병음: [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT) · 병음 생성: [pinyin-pro](https://github.com/zh-lx/pinyin-pro) (MIT) · 한국어 뜻·회화: 직접 작성
