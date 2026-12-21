// 사진 번역(ADR 0012)용 글자 인식 파일을 public/ocr 로 복사한다.
// 깃에는 넣지 않고(.gitignore), dev/build 전에 node_modules 에서 꺼내 같은 사이트에서 내려준다.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'public', 'ocr')
const files = [
  ['node_modules/tesseract.js/dist/worker.min.js', 'worker.min.js'],
  ['node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js', 'core/tesseract-core-lstm.wasm.js'],
  ['node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js', 'core/tesseract-core-simd-lstm.wasm.js'],
  ['node_modules/tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js', 'core/tesseract-core-relaxedsimd-lstm.wasm.js'],
  ['node_modules/@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz', 'lang/chi_sim.traineddata.gz'],
]
for (const [from, to] of files) {
  const src = join(root, from)
  if (!existsSync(src)) throw new Error(`글자 인식 파일이 없어요: ${from} (npm install 을 먼저 하세요)`)
  const dest = join(out, to)
  mkdirSync(dirname(dest), { recursive: true })
  copyFileSync(src, dest)
}
console.log(`ocr: ${files.length}개 파일을 public/ocr 에 복사`)
