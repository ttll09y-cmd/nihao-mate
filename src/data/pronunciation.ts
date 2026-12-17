export interface Tone {
  tone: number
  name: string
  mark: string
  example: string
  hanzi: string
  meaning: string
  tip: string
}

export const TONES: Tone[] = [
  { tone: 1, name: '1성', mark: 'ˉ', example: 'mā', hanzi: '妈', meaning: '엄마', tip: '높고 평평하게 쭉 — "솔" 음 높이로 길게' },
  { tone: 2, name: '2성', mark: 'ˊ', example: 'má', hanzi: '麻', meaning: '삼(식물), 저리다', tip: '중간에서 위로 — "응?" 하고 되물을 때처럼' },
  { tone: 3, name: '3성', mark: 'ˇ', example: 'mǎ', hanzi: '马', meaning: '말(동물)', tip: '낮게 내려갔다 살짝 올림 — 실제 대화에선 낮게만 눌러도 OK' },
  { tone: 4, name: '4성', mark: 'ˋ', example: 'mà', hanzi: '骂', meaning: '욕하다', tip: '위에서 아래로 뚝 — "야!" 하고 단호하게' },
  { tone: 5, name: '경성', mark: '·', example: 'ma', hanzi: '吗', meaning: '~까?(의문)', tip: '짧고 가볍게, 힘 빼고 툭' },
]

export interface Sound {
  py: string
  hanzi: string
  ko: string
  hint?: string
}

/** 성모 (자음) — 소리 낼 때는 대표 운모를 붙인 글자로 들려준다 */
export const INITIALS: Array<{ group: string; items: Sound[] }> = [
  { group: '입술소리', items: [
    { py: 'b', hanzi: '波', ko: '뽀', hint: '된소리 ㅃ에 가깝게' },
    { py: 'p', hanzi: '坡', ko: '포', hint: '숨을 세게 내보내는 ㅍ' },
    { py: 'm', hanzi: '摸', ko: '모' },
    { py: 'f', hanzi: '佛', ko: '포(f)', hint: '윗니로 아랫입술을 살짝 물고' },
  ] },
  { group: '혀끝소리', items: [
    { py: 'd', hanzi: '得', ko: '뜨어', hint: 'ㄸ에 가깝게' },
    { py: 't', hanzi: '特', ko: '트어', hint: '숨을 세게 ㅌ' },
    { py: 'n', hanzi: '讷', ko: '느어' },
    { py: 'l', hanzi: '勒', ko: '르어' },
  ] },
  { group: '혀뿌리소리', items: [
    { py: 'g', hanzi: '哥', ko: '끄어', hint: 'ㄲ에 가깝게' },
    { py: 'k', hanzi: '科', ko: '크어', hint: '숨을 세게 ㅋ' },
    { py: 'h', hanzi: '喝', ko: '흐어', hint: '목 안쪽을 긁듯이' },
  ] },
  { group: '혓바닥소리', items: [
    { py: 'j', hanzi: '基', ko: '지' },
    { py: 'q', hanzi: '七', ko: '치', hint: '숨을 세게' },
    { py: 'x', hanzi: '西', ko: '시' },
  ] },
  { group: '혀말은소리 (권설음)', items: [
    { py: 'zh', hanzi: '知', ko: '즈(r)', hint: '혀끝을 입천장 쪽으로 말아 올려' },
    { py: 'ch', hanzi: '吃', ko: '츠(r)', hint: '혀를 말고 숨을 세게' },
    { py: 'sh', hanzi: '诗', ko: '스(r)', hint: '혀를 말고 "스"' },
    { py: 'r', hanzi: '日', ko: '르(r)', hint: '혀를 말고 영어 r처럼' },
  ] },
  { group: '혀끝앞소리', items: [
    { py: 'z', hanzi: '资', ko: '쯔', hint: '혀끝을 윗니 뒤에' },
    { py: 'c', hanzi: '词', ko: '츠', hint: '쯔를 숨 세게' },
    { py: 's', hanzi: '思', ko: '쓰' },
  ] },
]

/** 운모 (모음) */
export const FINALS: Array<{ group: string; items: Sound[] }> = [
  { group: '단운모', items: [
    { py: 'a', hanzi: '啊', ko: '아' },
    { py: 'o', hanzi: '哦', ko: '오(어)' },
    { py: 'e', hanzi: '鹅', ko: '으어', hint: '"으"에서 "어"로 미끄러지듯' },
    { py: 'i', hanzi: '衣', ko: '이' },
    { py: 'u', hanzi: '乌', ko: '우' },
    { py: 'ü', hanzi: '鱼', ko: '위(입술 고정)', hint: '"이" 입 모양 그대로 입술만 동그랗게' },
  ] },
  { group: '복운모', items: [
    { py: 'ai', hanzi: '爱', ko: '아이' },
    { py: 'ei', hanzi: '诶', ko: '에이' },
    { py: 'ao', hanzi: '奥', ko: '아오' },
    { py: 'ou', hanzi: '欧', ko: '오우' },
    { py: 'ia', hanzi: '鸭', ko: '이아' },
    { py: 'ie', hanzi: '耶', ko: '이에' },
    { py: 'ua', hanzi: '蛙', ko: '우아' },
    { py: 'uo', hanzi: '窝', ko: '우오' },
    { py: 'üe', hanzi: '月', ko: '위에' },
  ] },
  { group: '비운모 (-n / -ng)', items: [
    { py: 'an', hanzi: '安', ko: '안' },
    { py: 'ang', hanzi: '昂', ko: '앙' },
    { py: 'en', hanzi: '恩', ko: '언' },
    { py: 'eng', hanzi: '灯', ko: '엉' },
    { py: 'in', hanzi: '因', ko: '인' },
    { py: 'ing', hanzi: '英', ko: '잉' },
    { py: 'ong', hanzi: '东', ko: '옹' },
    { py: 'ian', hanzi: '烟', ko: '이엔', hint: 'ian은 "이안"이 아니라 "이엔"' },
  ] },
]

export const TONE_RULES: Array<{ title: string; rule: string; examples: Array<{ zh: string; py: string; ko: string }> }> = [
  {
    title: '3성 + 3성',
    rule: '3성이 두 번 이어지면 앞의 3성은 2성으로 읽어요.',
    examples: [
      { zh: '你好', py: 'nǐ hǎo → ní hǎo', ko: '안녕하세요' },
      { zh: '很好', py: 'hěn hǎo → hén hǎo', ko: '아주 좋다' },
    ],
  },
  {
    title: '不 (bù) 의 성조 변화',
    rule: '不 뒤에 4성이 오면 不는 2성(bú)으로 읽어요.',
    examples: [
      { zh: '不是', py: 'bù shì → bú shì', ko: '~이 아니다' },
      { zh: '不客气', py: 'bù kèqi → bú kèqi', ko: '천만에요' },
    ],
  },
  {
    title: '一 (yī) 의 성조 변화',
    rule: '一 뒤에 4성이 오면 2성(yí), 1·2·3성이 오면 4성(yì)으로 읽어요. 숫자를 셀 때는 그대로 1성.',
    examples: [
      { zh: '一个', py: 'yī gè → yí gè', ko: '한 개' },
      { zh: '一起', py: 'yī qǐ → yì qǐ', ko: '함께' },
    ],
  },
  {
    title: '반3성',
    rule: '3성 뒤에 1·2·4성·경성이 오면 앞의 3성은 낮게 누르기만 하고 올리지 않아요.',
    examples: [
      { zh: '北京', py: 'běi jīng', ko: '베이징' },
      { zh: '老师', py: 'lǎo shī', ko: '선생님' },
    ],
  },
]

/** 성조 조합 연습용 2음절 단어 */
export const TONE_PAIRS: Array<{ zh: string; py: string; ko: string }> = [
  { zh: '飞机', py: 'fēijī', ko: '비행기 (1+1)' },
  { zh: '中国', py: 'Zhōngguó', ko: '중국 (1+2)' },
  { zh: '喝水', py: 'hē shuǐ', ko: '물 마시다 (1+3)' },
  { zh: '工作', py: 'gōngzuò', ko: '일 (1+4)' },
  { zh: '学生', py: 'xuésheng', ko: '학생 (2+경)' },
  { zh: '明天', py: 'míngtiān', ko: '내일 (2+1)' },
  { zh: '学习', py: 'xuéxí', ko: '공부하다 (2+2)' },
  { zh: '苹果', py: 'píngguǒ', ko: '사과 (2+3)' },
  { zh: '同事', py: 'tóngshì', ko: '동료 (2+4)' },
  { zh: '老师', py: 'lǎoshī', ko: '선생님 (3+1)' },
  { zh: '美国', py: 'Měiguó', ko: '미국 (3+2)' },
  { zh: '水果', py: 'shuǐguǒ', ko: '과일 (3+3)' },
  { zh: '考试', py: 'kǎoshì', ko: '시험 (3+4)' },
  { zh: '面包', py: 'miànbāo', ko: '빵 (4+1)' },
  { zh: '问题', py: 'wèntí', ko: '문제 (4+2)' },
  { zh: '电脑', py: 'diànnǎo', ko: '컴퓨터 (4+3)' },
  { zh: '再见', py: 'zàijiàn', ko: '안녕히 (4+4)' },
]
