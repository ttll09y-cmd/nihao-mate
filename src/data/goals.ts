import type { GoalId, Level } from '../types'

export interface Milestone {
  week: number
  title: string
  /** "이걸 할 수 있게 돼요" (사용자에게 약속하는 문장) */
  cando: string
  missions: string[]
  dialogues: string[]
  /** 이 급수 단어를 80% 이상 학습하면 완료 */
  vocab?: Level
  /** 모의고사 이 점수 이상 */
  exam?: number
}

export interface Goal {
  id: GoalId
  emoji: string
  title: string
  weeks: number
  /** 마케팅 한 줄 */
  pitch: string
  milestones: Milestone[]
}

export const GOALS: Goal[] = [
  {
    id: 'travel', emoji: '✈️', title: '중국 여행 가기', weeks: 8,
    pitch: '8주 뒤, 중국에서 혼자 주문하고 흥정하고 길을 찾아요',
    milestones: [
      { week: 1, title: '인사와 숫자', cando: '인사하고, 가격을 듣고 이해할 수 있어요', missions: [], dialogues: ['greeting', 'time'], vocab: 1 },
      { week: 2, title: '먹고 마시기', cando: '식당·카페에서 고수 빼고, 맵기까지 맞춰 주문해요', missions: ['rp-restaurant', 'rp-cilantro'], dialogues: ['restaurant', 'coffee'] },
      { week: 4, title: '이동하기', cando: '택시·지하철을 타고, 길을 잃어도 물어서 돌아와요', missions: ['rp-taxi', 'rp-lost'], dialogues: ['direction', 'subway'] },
      { week: 6, title: '쇼핑과 흥정', cando: '바가지를 피하고 값을 깎아서 사요', missions: ['rp-shopping', 'rp-overcharge'], dialogues: ['shopping'] },
      { week: 8, title: '숙소와 위기 대처', cando: '호텔 문제를 해결하고, 아프거나 시비가 붙어도 대처해요', missions: ['rp-hotel', 'rp-doctor', 'rp-trouble'], dialogues: ['hotel'] },
    ],
  },
  {
    id: 'dating', emoji: '💘', title: '중국인 친구·썸', weeks: 12,
    pitch: '12주 뒤, 중국인에게 먼저 말 걸고 데이트 약속까지 잡아요',
    milestones: [
      { week: 2, title: '나를 소개하기', cando: '이름·나라·가족·취미로 자기소개를 해요', missions: [], dialogues: ['greeting', 'country', 'family', 'hobby'], vocab: 1 },
      { week: 4, title: '먼저 말 걸기', cando: '처음 보는 사람에게 말을 걸고 위챗을 교환해요', missions: ['rp-wechat'], dialogues: ['coffee', 'weather'] },
      { week: 8, title: '첫 데이트', cando: '함께 식사하며 칭찬하고, 다음 약속을 잡아요', missions: ['rp-date', 'rp-restaurant'], dialogues: ['late', 'birthday'], vocab: 2 },
      { week: 12, title: '가까워지기', cando: '오해를 풀고 고민을 나누는 깊은 대화를 해요', missions: [], dialogues: ['apology', 'stress', 'study-chinese'], vocab: 3 },
    ],
  },
  {
    id: 'business', emoji: '💼', title: '중국 출장·비즈니스', weeks: 12,
    pitch: '12주 뒤, 중국 거래처와 명함 교환부터 술자리까지 해내요',
    milestones: [
      { week: 2, title: '비즈니스 첫인사', cando: '명함을 주고받고 회사를 소개해요', missions: ['rp-business-card'], dialogues: ['greeting', 'country'], vocab: 1 },
      { week: 4, title: '전화와 일정', cando: '전화로 약속을 잡고 회의를 준비해요', missions: [], dialogues: ['phone', 'meeting', 'time'], vocab: 2 },
      { week: 8, title: '식사와 술자리', cando: '접대 자리에서 건배하고, 술을 정중히 거절해요', missions: ['rp-drinking', 'rp-restaurant'], dialogues: ['restaurant'] },
      { week: 12, title: '출장 마스터', cando: '항공편 지연·호텔 문제를 처리하고 면접도 봐요', missions: ['rp-hotel', 'rp-interview', 'rp-taxi'], dialogues: ['flight-delay', 'hotel'], vocab: 3 },
    ],
  },
  {
    id: 'hsk', emoji: '🎓', title: 'HSK 4급 합격', weeks: 24,
    pitch: '24주 뒤, HSK 4급 합격선 180점을 넘어요',
    milestones: [
      { week: 4, title: 'HSK 1급 단어', cando: '150개 기초 단어로 간단한 문장을 말해요', missions: ['rp-restaurant'], dialogues: ['greeting', 'family'], vocab: 1 },
      { week: 8, title: 'HSK 2급 단어', cando: '300개 단어로 일상 대화를 이해해요', missions: ['rp-taxi'], dialogues: ['shopping', 'weather'], vocab: 2 },
      { week: 16, title: 'HSK 3급 단어', cando: '600개 단어로 생활 대부분을 해결해요', missions: ['rp-hotel', 'rp-doctor'], dialogues: ['phone', 'travel-plan'], vocab: 3 },
      { week: 24, title: 'HSK 4급 완성', cando: '1,200개 단어, 모의고사 180점 이상', missions: ['rp-interview'], dialogues: ['exam-prep', 'interview'], vocab: 4, exam: 180 },
    ],
  },
]

export const GOAL_BY_ID = new Map(GOALS.map((g) => [g.id, g]))
