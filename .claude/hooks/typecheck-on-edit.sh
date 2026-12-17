#!/usr/bin/env bash
# TS/TSX 파일을 고친 뒤 타입 오류가 있으면 Claude에게 알려준다 (exit 2 = 피드백 전달).
input=$(cat)
file=$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).tool_input.file_path||"")}catch{console.log("")}})')
case "$file" in
  *.ts|*.tsx) ;;
  *) exit 0 ;;
esac
cd "$CLAUDE_PROJECT_DIR" || exit 0
out=$(npx tsc -b --pretty false 2>&1)
if [ $? -ne 0 ]; then
  echo "타입 오류가 있습니다. 고쳐주세요:" >&2
  echo "$out" | head -30 >&2
  exit 2
fi
exit 0
