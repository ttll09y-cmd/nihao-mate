import type { ArrangeQ, ComposeQ } from './types'

export const ARRANGE: ArrangeQ[] = [
  { kind: 'arrange', id: 'a1', tiles: ['那本书', '被', '弟弟', '借走了'], ko: '그 책은 남동생이 빌려 갔다.', explain: '被자문: 대상 + 被 + 행위자 + 동사 + 결과.' },
  { kind: 'arrange', id: 'a2', tiles: ['请你', '把', '窗户', '打开'], ko: '창문 좀 열어 주세요.', explain: '把자문: 주어 + 把 + 대상 + 동사 + 보어.' },
  { kind: 'arrange', id: 'a3', tiles: ['他的', '汉语', '比我', '好得多'], ko: '그의 중국어는 나보다 훨씬 잘한다.', explain: '비교문: A + 比 + B + 형용사 + 得多.' },
  { kind: 'arrange', id: 'a4', tiles: ['我', '从来', '没', '去过', '长城'], ko: '나는 만리장성에 가 본 적이 없다.', explain: '从来没 + 동사 + 过 : 한 번도 ~한 적 없다.' },
  { kind: 'arrange', id: 'a5', tiles: ['这个', '问题', '值得', '我们', '讨论'], ko: '이 문제는 우리가 토론할 가치가 있다.', explain: '值得 + (주체) + 동사.' },
  { kind: 'arrange', id: 'a6', tiles: ['外面', '下着', '大雨', '呢'], ko: '밖에 큰비가 내리고 있어.', explain: '동사 + 着 … 呢 : 진행/지속.' },
  { kind: 'arrange', id: 'a7', tiles: ['她', '难过', '得', '哭了起来'], ko: '그녀는 슬퍼서 울기 시작했다.', explain: '형용사 + 得 + 정도보어.' },
  { kind: 'arrange', id: 'a8', tiles: ['我们', '应该', '尊重', '别人的', '意见'], ko: '우리는 다른 사람의 의견을 존중해야 한다.', explain: '주어 + 조동사(应该) + 동사 + 목적어.' },
]

export const COMPOSE: ComposeQ[] = [
  { kind: 'compose', id: 'c1', word: '打扫', hint: '방 청소하는 모습', model: '他正在打扫房间。', ko: '그는 방을 청소하고 있다.', explain: '正在 + 동사 + 목적어 로 진행 표현.' },
  { kind: 'compose', id: 'c2', word: '感冒', hint: '감기에 걸린 사람', model: '她感冒了，需要多休息。', ko: '그녀는 감기에 걸려서 많이 쉬어야 한다.', explain: '感冒了 + 이유/결과 문장.' },
  { kind: 'compose', id: 'c3', word: '礼物', hint: '선물을 주는 모습', model: '这是我送给你的生日礼物。', ko: '이건 내가 너에게 주는 생일 선물이야.', explain: '送给 + 사람 + 的 + 礼物.' },
  { kind: 'compose', id: 'c4', word: '紧张', hint: '시험 보기 전 긴장한 학생', model: '考试前他非常紧张。', ko: '시험 전에 그는 매우 긴장했다.', explain: '시간 + 주어 + 정도부사 + 형용사.' },
  { kind: 'compose', id: 'c5', word: '堵车', hint: '도로에 차가 꽉 막힌 모습', model: '下班的时候路上经常堵车。', ko: '퇴근할 때 길이 자주 막힌다.', explain: '…的时候 + 장소 + 빈도부사 + 堵车.' },
  { kind: 'compose', id: 'c6', word: '干杯', hint: '친구들이 건배하는 모습', model: '为我们的友谊干杯！', ko: '우리의 우정을 위해 건배!', explain: '为 + 대상 + 干杯 : ~을 위해 건배.' },
]
