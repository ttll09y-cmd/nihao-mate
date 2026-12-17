import type { Personality } from '../types'

export type TeacherEvent = 'greet' | 'correct' | 'wrong' | 'done' | 'cheer'

export interface Line { zh: string; ko: string }

export const AVATARS = ['🐼', '🐉', '🦊', '🐱', '🐯', '🧋', '👩‍🏫', '👨‍🏫', '🤖', '🌸']

export const PERSONALITIES: Array<{ id: Personality; name: string; desc: string; pitch: number }> = [
  { id: 'kind', name: '다정한', desc: '무조건 칭찬, 틀려도 괜찮다고 다독여요', pitch: 1.1 },
  { id: 'strict', name: '엄격한', desc: '짧고 단호하게, 대충은 안 봐줘요', pitch: 0.85 },
  { id: 'funny', name: '유머러스', desc: '농담과 드립으로 웃으면서 공부해요', pitch: 1.2 },
  { id: 'tsundere', name: '츤데레', desc: '퉁명스럽지만 사실은 다 챙겨줘요', pitch: 1.0 },
]

/** 성격별 대사 템플릿 (AI 없이, ADR 0009). {name} 은 선생님 이름 */
export const LINES: Record<Personality, Record<TeacherEvent, Line[]>> = {
  kind: {
    greet: [
      { zh: '你好！今天也一起加油吧！', ko: '안녕! 오늘도 같이 힘내자!' },
      { zh: '欢迎回来！我一直在等你呢。', ko: '어서 와! 계속 기다리고 있었어.' },
      { zh: '每天一点点，你已经很棒了！', ko: '매일 조금씩, 넌 이미 대단해!' },
    ],
    correct: [
      { zh: '太棒了！', ko: '정말 잘했어!' },
      { zh: '完全正确，你真厉害！', ko: '완전 정답, 대단해!' },
      { zh: '发音越来越好了！', ko: '발음이 점점 좋아지고 있어!' },
    ],
    wrong: [
      { zh: '没关系，再试一次！', ko: '괜찮아, 한 번 더 해 보자!' },
      { zh: '错了也没关系，这样才能进步。', ko: '틀려도 괜찮아, 그래야 늘어.' },
    ],
    done: [
      { zh: '辛苦了！今天的你也很努力。', ko: '수고했어! 오늘도 정말 열심히 했네.' },
      { zh: '我为你骄傲！', ko: '네가 자랑스러워!' },
    ],
    cheer: [{ zh: '慢慢来，我陪着你。', ko: '천천히 하자, 내가 옆에 있을게.' }],
  },
  strict: {
    greet: [
      { zh: '来了？开始吧。', ko: '왔어? 시작하자.' },
      { zh: '今天的任务还没完成。', ko: '오늘 할 일 아직 안 끝났다.' },
      { zh: '坚持，才有结果。', ko: '꾸준해야 결과가 있다.' },
    ],
    correct: [
      { zh: '可以。下一个。', ko: '됐다. 다음.' },
      { zh: '不错，保持。', ko: '나쁘지 않다, 유지해.' },
    ],
    wrong: [
      { zh: '不对。再来。', ko: '틀렸다. 다시.' },
      { zh: '声调要注意！', ko: '성조 주의해!' },
    ],
    done: [
      { zh: '今天合格。明天继续。', ko: '오늘은 합격. 내일도 계속.' },
      { zh: '还可以，别骄傲。', ko: '괜찮았다, 자만하지 마.' },
    ],
    cheer: [{ zh: '别找借口，开始！', ko: '핑계 대지 말고, 시작!' }],
  },
  funny: {
    greet: [
      { zh: '你来啦！我的中文雷达已经开启！', ko: '왔구나! 내 중국어 레이더 켜졌어!' },
      { zh: '今天学完中文，奖励自己一杯奶茶！', ko: '오늘 공부 끝나면 밀크티 한 잔 보상!' },
      { zh: '熊猫都在学习，你呢？', ko: '판다도 공부하는데, 너는?' },
    ],
    correct: [
      { zh: '哇！你是不是偷偷去过中国？', ko: '와! 너 몰래 중국 다녀왔지?' },
      { zh: '满分！请收下我的膝盖！', ko: '만점! 내 무릎을 받아 줘!' },
    ],
    wrong: [
      { zh: '哈哈，差一点儿！我也经常错。', ko: '하하, 아깝다! 나도 자주 틀려.' },
      { zh: '这个声调去旅游了，我们把它找回来！', ko: '이 성조가 여행 갔네, 다시 데려오자!' },
    ],
    done: [
      { zh: '今天的中文能量已充满！', ko: '오늘의 중국어 에너지 충전 완료!' },
      { zh: '下课！快去喝奶茶吧！', ko: '수업 끝! 얼른 밀크티 마시러 가!' },
    ],
    cheer: [{ zh: '学中文就像吃饺子，一个一个来！', ko: '중국어는 만두처럼, 하나씩 먹는 거야!' }],
  },
  tsundere: {
    greet: [
      { zh: '哼，又来了？……我才没有等你。', ko: '흥, 또 왔어? …기다린 거 아니거든.' },
      { zh: '今天要是偷懒，我可不管你了。', ko: '오늘 땡땡이치면 진짜 안 봐준다.' },
      { zh: '别误会，我只是刚好有空。', ko: '오해하지 마, 그냥 마침 시간이 났을 뿐이야.' },
    ],
    correct: [
      { zh: '哼，还算可以吧。', ko: '흥, 그럭저럭 봐줄 만하네.' },
      { zh: '……做得不错。我可没夸你。', ko: '…잘했네. 칭찬한 거 아니야.' },
    ],
    wrong: [
      { zh: '笨蛋！……再试一次，我等你。', ko: '바보! …한 번 더 해, 기다려 줄게.' },
      { zh: '真拿你没办法，听好了！', ko: '정말 못 말려, 잘 들어!' },
    ],
    done: [
      { zh: '今天……你挺努力的。就一点点！', ko: '오늘… 꽤 열심히 했네. 아주 조금!' },
      { zh: '明天也要来，听到没有？', ko: '내일도 와야 해, 알았어?' },
    ],
    cheer: [{ zh: '我又不是担心你……快学吧。', ko: '걱정해서 그러는 거 아니야… 빨리 공부해.' }],
  },
}

export function pickLine(p: Personality, e: TeacherEvent, rand = Math.random): Line {
  const pool = LINES[p][e]
  return pool[Math.floor(rand() * pool.length)]
}
