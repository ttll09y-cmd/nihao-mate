// HSK 단어(한자·병음, MIT 오픈 데이터) + 한국어 뜻(scripts/data/ko/*.txt)을 합쳐 src/data/vocab.json 생성
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = []
const missing = []
const seen = new Set()
for (const level of [1, 2, 3, 4]) {
  const words = JSON.parse(readFileSync(join(root, `scripts/data/hsk${level}.json`), 'utf8'))
  const ko = new Map(
    readFileSync(join(root, `scripts/data/ko/${level}.txt`), 'utf8')
      .split('\n')
      .filter((l) => l.includes(':'))
      .map((l) => {
        const i = l.indexOf(':')
        return [l.slice(0, i).trim(), l.slice(i + 1).trim()]
      }),
  )
  for (const w of words) {
    if (seen.has(w.h)) continue
    seen.add(w.h)
    const meaning = ko.get(w.h)
    if (!meaning) missing.push(`${level}:${w.h}`)
    out.push({ id: w.h, hanzi: w.h, pinyin: w.p.toLowerCase() === w.p ? w.p : w.p, ko: meaning ?? '', level })
  }
}
if (missing.length) {
  console.error('한국어 뜻이 없는 단어:', missing.join(' '))
  process.exit(1)
}
writeFileSync(join(root, 'src/data/vocab.json'), JSON.stringify(out) + '\n')
console.log(`vocab.json: ${out.length}개 단어`)
