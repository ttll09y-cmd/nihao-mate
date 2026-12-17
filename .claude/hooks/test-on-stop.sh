#!/usr/bin/env bash
# 작업을 마치기 전 변경된 src 파일이 있으면 테스트를 돌린다.
cd "$CLAUDE_PROJECT_DIR" || exit 0
if git diff --quiet HEAD -- src 2>/dev/null && [ -z "$(git ls-files --others --exclude-standard src)" ]; then
  exit 0
fi
out=$(npx vitest run --reporter=dot 2>&1)
if [ $? -ne 0 ]; then
  echo "테스트가 실패했습니다. 마치기 전에 고쳐주세요:" >&2
  echo "$out" | tail -30 >&2
  exit 2
fi
exit 0
