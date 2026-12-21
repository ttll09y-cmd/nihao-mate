// HSK 단어(한자·병음, MIT 오픈 데이터) + 한국어 뜻(scripts/data/ko/*.txt)을 합쳐 src/data/vocab.json 생성
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// 직접 검수한 보정: 병음 교정·뜻 교정·다음자 추가 (scripts/data/fixes.txt)
const pinyinFix = new Map()
const koFix = new Map()
const adds = []
for (const line of readFileSync(join(root, 'scripts/data/fixes.txt'), 'utf8').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue
  const [kind, ...f] = line.split('|').map((x) => x.trim())
  if (kind === 'fix') pinyinFix.set(f[0], f[1])
  else if (kind === 'ko') koFix.set(f[0], f[1])
  else if (kind === 'add') adds.push({ id: f[1], hanzi: f[2], pinyin: f[3], ko: f[4], level: Number(f[0]) })
}
// 고유명사만 대문자 유지
const PROPER = new Set(['北京', '中国', '长城', '长江', '亚洲'])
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
    const meaning = koFix.get(w.h) ?? ko.get(w.h)
    if (!meaning) missing.push(`${level}:${w.h}`)
    const py = pinyinFix.get(w.h) ?? (PROPER.has(w.h) ? w.p : w.p.toLowerCase())
    out.push({ id: w.h, hanzi: w.h, pinyin: py, ko: meaning ?? '', level })
  }
  for (const a of adds) if (a.level === level) out.push(a)
}
if (missing.length) {
  console.error('한국어 뜻이 없는 단어:', missing.join(' '))
  process.exit(1)
}
writeFileSync(join(root, 'src/data/vocab.json'), JSON.stringify(out) + '\n')
console.log(`vocab.json: ${out.length}개 단어`)
