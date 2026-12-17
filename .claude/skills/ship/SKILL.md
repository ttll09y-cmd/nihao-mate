---
name: ship
description: 변경 사항을 검사하고 GitHub에 올려 GitHub Pages 로 배포할 때 사용
---
# 배포 절차

1. `npm run check` (tsc + oxlint + vitest) 통과.
2. `npm run build` 성공 확인 (`dist/` 생성).
3. 커밋 후 `main` 에 push → `.github/workflows/deploy.yml` 이 GitHub Pages 로 자동 배포.
4. Actions 실행 결과를 확인하고, 실패하면 로그를 읽고 고친다.
5. 배포 주소: https://ttll09y-cmd.github.io/nihao-mate/
