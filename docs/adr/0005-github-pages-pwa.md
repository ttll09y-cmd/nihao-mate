# 0005. 배포: GitHub Pages + HashRouter + PWA
- 상태: 채택 · 날짜: 2026-12-17
## 맥락
사용자는 공개 저장소를 선택. 공개 저장소는 GitHub Pages가 무료.
## 결정
GitHub Actions로 `main` push 시 빌드·배포. Vite `base: '/nihao-mate/'`. Pages는 SPA 경로 재작성이 없으므로 `HashRouter` 사용. `manifest.webmanifest` + 간단한 서비스워커로 홈 화면 설치·오프라인 캐시.
## 고려한 대안
- Vercel/Netlify 무료: 가능하지만 계정 추가 필요 → Pages로 충분.
- vite-plugin-pwa: 편리하지만 의존성↑ → 손으로 쓴 작은 sw.js로 충분.
## 결과
- 좋은 점: 비용 0, push만 하면 배포. 나쁜 점: URL에 `#/` 포함.
