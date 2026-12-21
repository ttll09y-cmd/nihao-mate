import type { Level } from '../types'
import { lengthen } from './missions/extend'
import { DATING_MISSIONS } from './missions/dating'
import { BUSINESS_MISSIONS } from './missions/business'
import { TRAVEL_MISSIONS } from './missions/travel'

// AI 없는 분기형 롤플레이 대본 (ADR 0008). 상대(npc) 대사 → 내 대답 선택지 → 다음 장면.
export interface RoleOption {
  zh: string
  ko: string
  next: string
}

export interface RoleNode {
  npc: { zh: string; ko: string }
  options?: RoleOption[]
  /** 끝 장면이면 마무리 한마디 (한국어) */
  end?: string
}

export type RoleTag = 'travel' | 'dating' | 'survival' | 'business' | 'daily'

export const TAG_KO: Record<RoleTag, string> = { travel: '여행', dating: '친구·썸', survival: '생존', business: '비즈니스', daily: '중국 생활' }

export interface Roleplay {
  id: string
  tag: RoleTag
  /** 우리가 직접 기획한 실전 상황 (교과서에 없는 것) */
  special?: boolean
  level: Level
  emoji: string
  title: string
  role: string
  goal: string
  start: string
  nodes: Record<string, RoleNode>
}

const CLASSIC: Roleplay[] = [
  {
    id: 'rp-restaurant', tag: 'travel', level: 1, emoji: '🍜', title: '식당 주문', role: '나: 손님 · 상대: 종업원',
    goal: '자리에 앉아 음식과 음료를 주문하고 계산까지 해 보세요.',
    start: 'welcome',
    nodes: {
      welcome: { npc: { zh: '欢迎光临！几位？', ko: '어서 오세요! 몇 분이세요?' }, options: [
        { zh: '一位。', ko: '한 명이요.', next: 'menu' },
        { zh: '两位。', ko: '두 명이요.', next: 'menu' },
      ] },
      menu: { npc: { zh: '请坐。这是菜单，您想吃什么？', ko: '앉으세요. 메뉴판이에요, 뭐 드시겠어요?' }, options: [
        { zh: '我要一碗面条。', ko: '국수 한 그릇 주세요.', next: 'drink' },
        { zh: '我想吃饺子。', ko: '만두 먹고 싶어요.', next: 'dumpling' },
        { zh: '有什么好吃的？', ko: '뭐가 맛있어요?', next: 'recommend' },
      ] },
      recommend: { npc: { zh: '我们的饺子和面条都很好吃。', ko: '저희 만두랑 국수 다 맛있어요.' }, options: [
        { zh: '那我要一碗面条。', ko: '그럼 국수 한 그릇 주세요.', next: 'drink' },
        { zh: '那我要饺子。', ko: '그럼 만두로 할게요.', next: 'dumpling' },
      ] },
      dumpling: { npc: { zh: '饺子要几两？', ko: '만두는 몇 량(양) 드릴까요?' }, options: [
        { zh: '要二两。', ko: '2량이요.', next: 'drink' },
        { zh: '要半斤。', ko: '반 근이요.', next: 'drink' },
      ] },
      drink: { npc: { zh: '好的。喝点儿什么？', ko: '네. 마실 건요?' }, options: [
        { zh: '一杯茶，谢谢。', ko: '차 한 잔이요, 감사합니다.', next: 'pay' },
        { zh: '一瓶啤酒。', ko: '맥주 한 병이요.', next: 'pay' },
        { zh: '不用了，谢谢。', ko: '괜찮아요, 감사합니다.', next: 'pay' },
      ] },
      pay: { npc: { zh: '您的菜来了。请慢用！', ko: '음식 나왔습니다. 맛있게 드세요!' }, options: [
        { zh: '服务员，买单！', ko: '여기요, 계산할게요!', next: 'bill' },
        { zh: '可以用手机付钱吗？', ko: '휴대폰으로 결제돼요?', next: 'bill' },
      ] },
      bill: { npc: { zh: '一共四十二块。可以用手机付。欢迎下次再来！', ko: '모두 42위안입니다. 휴대폰 결제 돼요. 또 오세요!' }, end: '주문부터 계산까지 성공했어요! 🍜' },
    },
  },
  {
    id: 'rp-taxi', tag: 'travel', level: 2, emoji: '🚕', title: '택시로 호텔 가기', role: '나: 승객 · 상대: 택시 기사',
    goal: '목적지를 말하고, 길이 막히면 대처하고, 내려서 결제하세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '你好，去哪儿？', ko: '안녕하세요, 어디 가세요?' }, options: [
        { zh: '去北京饭店。', ko: '베이징 호텔이요.', next: 'far' },
        { zh: '去火车站。', ko: '기차역이요.', next: 'far' },
      ] },
      far: { npc: { zh: '好的。现在路上车很多，可能要四十分钟。', ko: '네. 지금 차가 많아서 40분 정도 걸릴 거예요.' }, options: [
        { zh: '没关系，我不着急。', ko: '괜찮아요, 안 급해요.', next: 'chat' },
        { zh: '能快一点儿吗？我有点儿急。', ko: '좀 빨리 갈 수 있어요? 조금 급해요.', next: 'hurry' },
      ] },
      hurry: { npc: { zh: '我走小路试试，可能快一点儿。', ko: '골목길로 가 볼게요, 좀 빠를 수도 있어요.' }, options: [
        { zh: '太好了，谢谢师傅！', ko: '잘됐네요, 감사합니다 기사님!', next: 'arrive' },
      ] },
      chat: { npc: { zh: '你是来旅游的吗？你的汉语说得不错！', ko: '여행 오셨어요? 중국어 잘하시네요!' }, options: [
        { zh: '是的，我是韩国人。', ko: '네, 저는 한국 사람이에요.', next: 'arrive' },
        { zh: '哪里哪里，我还在学习。', ko: '아니에요, 아직 배우는 중이에요.', next: 'arrive' },
      ] },
      arrive: { npc: { zh: '到了。一共六十八块。', ko: '도착했습니다. 모두 68위안이에요.' }, options: [
        { zh: '给你一百块。', ko: '100위안 드릴게요.', next: 'change' },
        { zh: '我用手机付。', ko: '휴대폰으로 낼게요.', next: 'thanks' },
      ] },
      change: { npc: { zh: '找你三十二块。请拿好东西，再见！', ko: '32위안 거스름돈이요. 짐 잘 챙기세요, 안녕히 가세요!' }, end: '무사히 도착했어요! 🚕' },
      thanks: { npc: { zh: '收到了，谢谢！再见！', ko: '받았습니다, 감사합니다! 안녕히 가세요!' }, end: '무사히 도착했어요! 🚕' },
    },
  },
  {
    id: 'rp-shopping', tag: 'travel', level: 2, emoji: '👕', title: '옷 사며 흥정하기', role: '나: 손님 · 상대: 점원',
    goal: '마음에 드는 옷을 찾아 입어 보고, 값을 깎아서 사세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '你好，想买什么？', ko: '안녕하세요, 뭘 찾으세요?' }, options: [
        { zh: '我想买一件衬衫。', ko: '셔츠 한 벌 사고 싶어요.', next: 'color' },
        { zh: '我想买一条裤子。', ko: '바지 한 벌 사고 싶어요.', next: 'color' },
      ] },
      color: { npc: { zh: '你喜欢什么颜色的？', ko: '어떤 색 좋아하세요?' }, options: [
        { zh: '我喜欢白色的。', ko: '흰색이 좋아요.', next: 'try' },
        { zh: '有黑色的吗？', ko: '검은색 있어요?', next: 'try' },
      ] },
      try: { npc: { zh: '有，这件怎么样？你可以试试。', ko: '있어요, 이거 어때요? 입어 보세요.' }, options: [
        { zh: '有点儿小，有大一点儿的吗？', ko: '좀 작네요, 더 큰 거 있어요?', next: 'bigger' },
        { zh: '很合适，多少钱？', ko: '잘 맞아요, 얼마예요?', next: 'price' },
      ] },
      bigger: { npc: { zh: '这件是大号的，你再试试。', ko: '이건 큰 사이즈예요, 다시 입어 보세요.' }, options: [
        { zh: '这件正好，多少钱？', ko: '이건 딱 맞네요, 얼마예요?', next: 'price' },
      ] },
      price: { npc: { zh: '三百块。', ko: '300위안이요.' }, options: [
        { zh: '太贵了，便宜一点儿吧。', ko: '너무 비싸요, 좀 깎아 주세요.', next: 'bargain' },
        { zh: '好，我买了。', ko: '좋아요, 살게요.', next: 'buy' },
      ] },
      bargain: { npc: { zh: '那两百六，不能再少了。', ko: '그럼 260위안, 더는 안 돼요.' }, options: [
        { zh: '两百块可以吗？', ko: '200위안 돼요?', next: 'final' },
        { zh: '好吧，我要了。', ko: '알겠어요, 살게요.', next: 'buy' },
      ] },
      final: { npc: { zh: '好吧好吧，两百二，给你了！', ko: '알겠어요, 220위안에 드릴게요!' }, options: [
        { zh: '太好了，谢谢！', ko: '잘됐네요, 감사합니다!', next: 'buy' },
      ] },
      buy: { npc: { zh: '谢谢！欢迎下次再来！', ko: '감사합니다! 또 오세요!' }, end: '쇼핑 성공! 👕' },
    },
  },
  {
    id: 'rp-hotel', tag: 'travel', level: 3, emoji: '🏨', title: '호텔 체크인과 문제 해결', role: '나: 투숙객 · 상대: 프런트 직원',
    goal: '예약을 확인하고 체크인한 뒤, 방 문제를 해결해 보세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '您好，欢迎光临。请问有预订吗？', ko: '안녕하세요, 어서 오세요. 예약하셨나요?' }, options: [
        { zh: '有，我在网上订了两个晚上。', ko: '네, 인터넷으로 이틀 밤 예약했어요.', next: 'passport' },
        { zh: '没有，还有空房间吗？', ko: '아니요, 빈방 있어요?', next: 'noBooking' },
      ] },
      noBooking: { npc: { zh: '还有一个大床房，一晚五百块。', ko: '더블룸 하나 남았어요, 1박에 500위안이에요.' }, options: [
        { zh: '好，我住两个晚上。', ko: '좋아요, 이틀 묵을게요.', next: 'passport' },
        { zh: '有便宜一点儿的吗？', ko: '좀 더 싼 방 있어요?', next: 'cheaper' },
      ] },
      cheaper: { npc: { zh: '对不起，今天只剩这一间了。', ko: '죄송해요, 오늘은 이 방 하나만 남았어요.' }, options: [
        { zh: '那好吧，就这间。', ko: '그럼 그 방으로 할게요.', next: 'passport' },
      ] },
      passport: { npc: { zh: '请给我看一下您的护照。', ko: '여권 좀 보여 주세요.' }, options: [
        { zh: '给你。早饭几点开始？', ko: '여기요. 아침은 몇 시에 시작해요?', next: 'key' },
        { zh: '给你。房间里能上网吗？', ko: '여기요. 방에서 인터넷 돼요?', next: 'wifi' },
      ] },
      wifi: { npc: { zh: '可以，密码在房卡上。您的房间在十二层。', ko: '네, 비밀번호는 카드키에 있어요. 방은 12층이에요.' }, options: [
        { zh: '好的，谢谢。', ko: '네, 감사합니다.', next: 'problem' },
      ] },
      key: { npc: { zh: '早上七点到十点。这是房卡，您的房间在十二层。', ko: '아침 7시부터 10시까지요. 카드키 여기 있고, 방은 12층이에요.' }, options: [
        { zh: '好的，谢谢。', ko: '네, 감사합니다.', next: 'problem' },
      ] },
      problem: { npc: { zh: '（过了一会儿）您好，前台。有什么可以帮您？', ko: '(잠시 후 전화) 네, 프런트입니다. 무엇을 도와드릴까요?' }, options: [
        { zh: '房间的空调坏了，太热了。', ko: '방 에어컨이 고장 나서 너무 더워요.', next: 'fix' },
        { zh: '洗手间没有热水。', ko: '화장실에 뜨거운 물이 안 나와요.', next: 'fix' },
        { zh: '我想换一个安静的房间。', ko: '조용한 방으로 바꾸고 싶어요.', next: 'change' },
      ] },
      fix: { npc: { zh: '真抱歉，我马上让师傅上去检查。', ko: '정말 죄송합니다, 바로 기사님을 올려 보내 확인할게요.' }, options: [
        { zh: '好的，麻烦你们了。', ko: '네, 수고 좀 부탁드려요.', next: 'endGood' },
        { zh: '能给我换个房间吗？', ko: '방을 바꿔 줄 수 있어요?', next: 'change' },
      ] },
      change: { npc: { zh: '没问题，请您到前台来拿新的房卡。', ko: '문제없습니다, 프런트로 오셔서 새 카드키를 받아 가세요.' }, options: [
        { zh: '好的，我马上下去。', ko: '네, 바로 내려갈게요.', next: 'endGood' },
      ] },
      endGood: { npc: { zh: '不客气，祝您住得愉快！', ko: '천만에요, 즐거운 숙박 되세요!' }, end: '체크인과 문제 해결 완료! 🏨' },
    },
  },
  {
    id: 'rp-doctor', tag: 'survival', level: 3, emoji: '🩺', title: '병원 진료', role: '나: 환자 · 상대: 의사',
    goal: '증상을 설명하고, 약 먹는 방법을 확인하세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '你好，哪儿不舒服？', ko: '안녕하세요, 어디가 불편하세요?' }, options: [
        { zh: '我头疼，还发烧。', ko: '머리가 아프고 열도 나요.', next: 'since' },
        { zh: '我肚子疼。', ko: '배가 아파요.', next: 'stomach' },
        { zh: '我一直咳嗽。', ko: '계속 기침을 해요.', next: 'since' },
      ] },
      since: { npc: { zh: '从什么时候开始的？', ko: '언제부터 그랬어요?' }, options: [
        { zh: '从昨天晚上开始的。', ko: '어젯밤부터요.', next: 'check' },
        { zh: '已经三天了。', ko: '벌써 사흘 됐어요.', next: 'check' },
      ] },
      stomach: { npc: { zh: '昨天吃了什么？', ko: '어제 뭘 드셨어요?' }, options: [
        { zh: '吃了很多辣的菜。', ko: '매운 음식을 많이 먹었어요.', next: 'check' },
        { zh: '喝了很多冰的饮料。', ko: '차가운 음료를 많이 마셨어요.', next: 'check' },
      ] },
      check: { npc: { zh: '我给你检查一下……问题不大，我给你开点儿药。', ko: '진찰해 볼게요… 큰 문제는 없어요, 약을 좀 처방해 줄게요.' }, options: [
        { zh: '这个药怎么吃？', ko: '이 약은 어떻게 먹어요?', next: 'howto' },
        { zh: '需要打针吗？', ko: '주사 맞아야 하나요?', next: 'needle' },
      ] },
      needle: { npc: { zh: '不用打针，吃药就可以。', ko: '주사는 안 맞아도 돼요, 약만 먹으면 돼요.' }, options: [
        { zh: '太好了。药怎么吃？', ko: '다행이에요. 약은 어떻게 먹어요?', next: 'howto' },
      ] },
      howto: { npc: { zh: '一天三次，每次两片，饭后吃。多喝水，好好休息。', ko: '하루 세 번, 한 번에 두 알, 식후에 드세요. 물 많이 마시고 푹 쉬세요.' }, options: [
        { zh: '明白了，谢谢大夫！', ko: '알겠습니다, 감사합니다 선생님!', next: 'end' },
      ] },
      end: { npc: { zh: '不客气，祝你早日恢复健康！', ko: '천만에요, 빨리 낫길 바라요!' }, end: '진료 완료, 몸조리 잘하세요! 🩺' },
    },
  },
  {
    id: 'rp-interview', tag: 'business', level: 4, emoji: '💼', title: '취업 면접', role: '나: 지원자 · 상대: 면접관',
    goal: '자기소개, 지원 동기, 장단점을 말하고 면접을 마무리하세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '你好，请坐。先简单介绍一下你自己吧。', ko: '안녕하세요, 앉으세요. 먼저 간단히 자기소개 해 주세요.' }, options: [
        { zh: '我叫金民，是韩国人，大学的专业是经济。', ko: '김민이라고 하고, 한국인이며 대학 전공은 경제입니다.', next: 'why' },
        { zh: '我叫金民，以前在一家贸易公司工作了三年。', ko: '김민이라고 하고, 전에 무역 회사에서 3년 일했습니다.', next: 'experience' },
      ] },
      experience: { npc: { zh: '你在那家公司主要负责什么？', ko: '그 회사에서는 주로 뭘 담당했어요?' }, options: [
        { zh: '我主要负责跟中国客户联系。', ko: '주로 중국 고객과의 연락을 담당했습니다.', next: 'why' },
        { zh: '我负责翻译和安排会议。', ko: '번역과 회의 준비를 담당했습니다.', next: 'why' },
      ] },
      why: { npc: { zh: '你为什么想来我们公司工作？', ko: '왜 우리 회사에서 일하고 싶어요?' }, options: [
        { zh: '因为贵公司很重视国际交流，我对这个行业很感兴趣。', ko: '귀사가 국제 교류를 중시하고, 이 업계에 관심이 많기 때문입니다.', next: 'weak' },
        { zh: '我希望能发挥我的语言能力，积累更多经验。', ko: '제 언어 능력을 발휘하고 더 많은 경험을 쌓고 싶습니다.', next: 'weak' },
      ] },
      weak: { npc: { zh: '你觉得自己有什么优点和缺点？', ko: '본인의 장점과 단점은 뭐라고 생각해요?' }, options: [
        { zh: '我的优点是认真负责，缺点是有时候太着急。', ko: '장점은 성실하고 책임감 있는 것, 단점은 가끔 너무 서두르는 것입니다.', next: 'question' },
        { zh: '我很积极，但是有时候不太会拒绝别人。', ko: '적극적이지만 가끔 남의 부탁을 잘 거절하지 못합니다.', next: 'question' },
      ] },
      question: { npc: { zh: '好的。你有什么问题要问我们吗？', ko: '좋아요. 저희에게 궁금한 점 있어요?' }, options: [
        { zh: '请问这个工作需要经常出差吗？', ko: '이 일은 출장이 잦은가요?', next: 'answer' },
        { zh: '请问什么时候能知道结果？', ko: '결과는 언제 알 수 있나요?', next: 'result' },
        { zh: '没有了，谢谢您。', ko: '없습니다, 감사합니다.', next: 'result' },
      ] },
      answer: { npc: { zh: '一个月大概出差一两次，主要是去上海。', ko: '한 달에 한두 번쯤, 주로 상하이로 출장 가요.' }, options: [
        { zh: '没问题，我很愿意出差。', ko: '문제없습니다, 기꺼이 출장 가겠습니다.', next: 'result' },
      ] },
      result: { npc: { zh: '我们下个星期会通知你结果。谢谢你今天来面试。', ko: '다음 주에 결과를 알려 드릴게요. 오늘 면접 와 줘서 고마워요.' }, options: [
        { zh: '谢谢您给我这个机会，再见！', ko: '기회를 주셔서 감사합니다, 안녕히 계세요!', next: 'end' },
      ] },
      end: { npc: { zh: '再见，祝你好运！', ko: '안녕히 가세요, 행운을 빌어요!' }, end: '면접을 끝까지 해냈어요! 💼' },
    },
  },
  {
    id: 'rp-wechat', tag: 'dating', special: true, level: 2, emoji: '💬', title: '카페에서 말 걸고 위챗 교환하기', role: '나: 여행자 · 상대: 옆자리 중국인',
    goal: '자연스럽게 말을 걸고, 대화를 이어 가서 위챗(WeChat) 친구를 맺어 보세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '（你旁边的人在看一本中文书。）', ko: '(옆자리 사람이 중국어 책을 읽고 있다. 말을 걸어 보자.)' }, options: [
        { zh: '你好！这本书好看吗？', ko: '안녕하세요! 이 책 재미있어요?', next: 'book' },
        { zh: '不好意思，这儿有人吗？', ko: '실례지만, 여기 자리 있어요?', next: 'seat' },
      ] },
      seat: { npc: { zh: '没有，你坐吧。你是外国人吗？', ko: '없어요, 앉으세요. 외국 분이세요?' }, options: [
        { zh: '对，我是韩国人，来这儿旅游。', ko: '네, 한국 사람이고 여행 왔어요.', next: 'travel' },
      ] },
      book: { npc: { zh: '很好看！你也看中文书吗？你的发音真好。', ko: '재미있어요! 중국어 책도 읽어요? 발음 정말 좋네요.' }, options: [
        { zh: '谢谢！我在学汉语，我是韩国人。', ko: '고마워요! 중국어 배우고 있어요, 한국 사람이에요.', next: 'travel' },
        { zh: '哪里哪里，我只会说一点儿。', ko: '아니에요, 조금밖에 못 해요.', next: 'travel' },
      ] },
      travel: { npc: { zh: '真的吗？我很喜欢韩国电视剧！你来这儿多久了？', ko: '정말요? 저 한국 드라마 정말 좋아해요! 여기 온 지 얼마나 됐어요?' }, options: [
        { zh: '我昨天刚到。你有什么推荐的地方吗？', ko: '어제 막 왔어요. 추천할 만한 곳 있어요?', next: 'recommend' },
        { zh: '一个星期了。你喜欢哪部韩剧？', ko: '일주일 됐어요. 어떤 한국 드라마 좋아해요?', next: 'drama' },
      ] },
      recommend: { npc: { zh: '附近有一条老街，晚上特别漂亮，还有很多好吃的。', ko: '근처에 옛 거리가 있는데 밤에 정말 예쁘고 맛있는 것도 많아요.' }, options: [
        { zh: '听起来不错！你可以加我微信吗？以后问你。', ko: '좋네요! 위챗 추가해도 될까요? 나중에 물어볼게요.', next: 'wechat' },
        { zh: '你有空的话，可以带我去吗？', ko: '시간 되면 데려가 줄 수 있어요?', next: 'invite' },
      ] },
      drama: { npc: { zh: '我最近在看一部爱情剧，男主角特别帅！', ko: '요즘 로맨스 드라마 보는데 남자 주인공이 정말 잘생겼어요!' }, options: [
        { zh: '哈哈，我可以教你韩语，你教我汉语，怎么样？', ko: '하하, 제가 한국어 가르쳐 줄 테니 중국어 가르쳐 줄래요?', next: 'exchange' },
      ] },
      exchange: { npc: { zh: '好主意！语言交换！我们加个微信吧？', ko: '좋은 생각이에요! 언어 교환! 위챗 추가할까요?' }, options: [
        { zh: '好啊！我扫你还是你扫我？', ko: '좋아요! 제가 스캔할까요, 아니면 당신이?', next: 'scan' },
      ] },
      invite: { npc: { zh: '可以啊，我明天晚上有空。我们加个微信，到时候联系？', ko: '좋아요, 내일 저녁에 시간 있어요. 위챗 추가하고 그때 연락할까요?' }, options: [
        { zh: '太好了！我扫你吧。', ko: '좋아요! 제가 스캔할게요.', next: 'scan' },
      ] },
      wechat: { npc: { zh: '当然可以！', ko: '당연하죠!' }, options: [
        { zh: '我扫你吧。', ko: '제가 스캔할게요.', next: 'scan' },
      ] },
      scan: { npc: { zh: '好了，我加你了！有空一起玩儿！', ko: '됐다, 추가했어요! 시간 날 때 같이 놀아요!' }, end: '위챗 친구 맺기 성공! 💬' },
    },
  },
  {
    id: 'rp-date', tag: 'dating', special: true, level: 3, emoji: '💘', title: '첫 데이트 저녁', role: '나: 데이트 상대 · 상대: 중국인 친구',
    goal: '칭찬하고, 취향을 묻고, 다음 약속까지 잡아 보세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '不好意思，我来晚了！等很久了吗？', ko: '미안해요, 늦었어요! 오래 기다렸어요?' }, options: [
        { zh: '没有，我也刚到。你今天真漂亮！', ko: '아니요, 저도 방금 왔어요. 오늘 정말 예쁘네요!', next: 'compliment' },
        { zh: '没关系，路上堵车吧？', ko: '괜찮아요, 길 막혔죠?', next: 'order' },
      ] },
      compliment: { npc: { zh: '哈哈，谢谢！你也很帅。我们点菜吧？', ko: '하하, 고마워요! 당신도 멋있어요. 주문할까요?' }, options: [
        { zh: '好啊，你喜欢吃辣的吗？', ko: '좋아요, 매운 거 좋아해요?', next: 'spicy' },
      ] },
      order: { npc: { zh: '是啊，堵得厉害。我们点菜吧，你喜欢吃什么？', ko: '네, 엄청 막혔어요. 주문할까요, 뭐 좋아해요?' }, options: [
        { zh: '我什么都吃，你推荐吧。', ko: '저는 다 먹어요, 추천해 줘요.', next: 'spicy' },
      ] },
      spicy: { npc: { zh: '我是四川人，特别能吃辣！这家的火锅很有名。', ko: '저 쓰촨 사람이라 매운 거 정말 잘 먹어요! 이 집 훠궈가 유명해요.' }, options: [
        { zh: '那我们吃火锅吧！不过我要微辣的。', ko: '그럼 훠궈 먹어요! 근데 저는 덜 맵게요.', next: 'hobby' },
        { zh: '太好了，我也想试试四川菜。', ko: '좋아요, 저도 쓰촨 요리 먹어 보고 싶어요.', next: 'hobby' },
      ] },
      hobby: { npc: { zh: '你周末一般做什么？', ko: '주말엔 보통 뭐 해요?' }, options: [
        { zh: '我喜欢看电影，你呢？', ko: '영화 보는 거 좋아해요, 당신은요?', next: 'movie' },
        { zh: '我常常去公园散步、拍照片。', ko: '자주 공원에서 산책하고 사진 찍어요.', next: 'photo' },
      ] },
      movie: { npc: { zh: '我也是！最近有一部新电影，听说很好看。', ko: '저도요! 요즘 새 영화 하나 있는데 재밌대요.' }, options: [
        { zh: '那下个周末我们一起去看吧？', ko: '그럼 다음 주말에 같이 보러 갈래요?', next: 'next' },
      ] },
      photo: { npc: { zh: '真的？那你一定拍得很好。我也想学！', ko: '정말요? 그럼 분명 사진 잘 찍겠네요. 저도 배우고 싶어요!' }, options: [
        { zh: '下个周末我教你，好不好？', ko: '다음 주말에 가르쳐 줄게요, 어때요?', next: 'next' },
      ] },
      next: { npc: { zh: '好啊，我很期待！今天很开心。', ko: '좋아요, 기대돼요! 오늘 정말 즐거웠어요.' }, options: [
        { zh: '我也是，到家给我发个消息。', ko: '저도요, 집에 도착하면 메시지 보내요.', next: 'end' },
      ] },
      end: { npc: { zh: '好的，晚安！', ko: '네, 잘 자요!' }, end: '두 번째 데이트 약속 성공! 💘' },
    },
  },
  {
    id: 'rp-trouble', tag: 'survival', special: true, level: 3, emoji: '🚨', title: '길에서 시비가 붙었을 때', role: '나: 행인 · 상대: 화난 남자',
    goal: '감정을 가라앉히고 사과하거나, 단호하게 거절하고 안전하게 빠져나오세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '喂！你撞到我了！你没长眼睛吗？', ko: '야! 나 쳤잖아! 눈이 없어?' }, options: [
        { zh: '对不起，我不是故意的。', ko: '죄송해요, 일부러 그런 거 아니에요.', next: 'calm' },
        { zh: '是你先撞我的！', ko: '당신이 먼저 부딪쳤잖아요!', next: 'angry' },
      ] },
      angry: { npc: { zh: '你说什么？你想打架吗？', ko: '뭐라고? 싸우자는 거야?' }, options: [
        { zh: '我不想吵架，我们都冷静一下。', ko: '싸우고 싶지 않아요, 둘 다 진정해요.', next: 'calm' },
        { zh: '你再这样，我就报警了！', ko: '계속 이러면 경찰 부를 거예요!', next: 'police' },
      ] },
      calm: { npc: { zh: '你把我的咖啡弄洒了，你得赔我！', ko: '네가 내 커피 쏟았잖아, 물어내!' }, options: [
        { zh: '好吧，我给你买一杯新的。', ko: '알겠어요, 새로 한 잔 사 드릴게요.', next: 'settle' },
        { zh: '你要多少钱？我不会给你太多。', ko: '얼마를 원해요? 많이는 못 줘요.', next: 'money' },
      ] },
      money: { npc: { zh: '给我五百块！', ko: '500위안 내놔!' }, options: [
        { zh: '一杯咖啡不可能五百块。我们去找警察说清楚吧。', ko: '커피 한 잔이 500위안일 리 없죠. 경찰한테 가서 분명히 해요.', next: 'police' },
      ] },
      police: { npc: { zh: '算了算了，今天我倒霉！', ko: '됐어 됐어, 오늘 재수 없네!' }, options: [
        { zh: '（快点儿离开，往人多的地方走。）', ko: '(빨리 자리를 떠나 사람 많은 쪽으로 간다.)', next: 'safe' },
      ] },
      settle: { npc: { zh: '……好吧，下次走路小心点儿。', ko: '…알았어, 다음엔 길 조심해.' }, options: [
        { zh: '好的，真不好意思。', ko: '네, 정말 죄송해요.', next: 'safe' },
      ] },
      safe: { npc: { zh: '（你安全地离开了。）', ko: '(안전하게 빠져나왔다.)' }, end: '위기 탈출 성공! 실제로는 사람 많은 곳으로, 위험하면 110(경찰)에 전화하세요. 🚨' },
    },
  },
  {
    id: 'rp-overcharge', tag: 'survival', special: true, level: 3, emoji: '💸', title: '바가지요금 대처하기', role: '나: 관광객 · 상대: 기념품 가게 주인',
    goal: '터무니없는 가격에 당황하지 말고, 가격을 확인하고 흥정하거나 거절하세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '这个手机壳，八百块！', ko: '이 휴대폰 케이스, 800위안!' }, options: [
        { zh: '什么？八百？你开玩笑吧！', ko: '뭐라고요? 800? 농담이죠!', next: 'excuse' },
        { zh: '太贵了，别的店才三十块。', ko: '너무 비싸요, 다른 가게는 30위안이에요.', next: 'compare' },
      ] },
      excuse: { npc: { zh: '这是手工做的，质量特别好！', ko: '이건 수제라서 품질이 아주 좋아요!' }, options: [
        { zh: '我看就是普通的塑料。最多五十。', ko: '그냥 평범한 플라스틱 같은데요. 최대 50위안.', next: 'counter' },
        { zh: '算了，我不要了。', ko: '됐어요, 안 살래요.', next: 'leave' },
      ] },
      compare: { npc: { zh: '那些都是假的！我的是真的。', ko: '그건 다 가짜예요! 내 건 진짜야.' }, options: [
        { zh: '那你把价格写下来，我拍个照片。', ko: '그럼 가격 적어 주세요, 사진 찍어 둘게요.', next: 'counter' },
        { zh: '算了，我不要了。', ko: '됐어요, 안 살래요.', next: 'leave' },
      ] },
      leave: { npc: { zh: '哎，别走别走！一百块，怎么样？', ko: '아, 가지 마요! 100위안 어때요?' }, options: [
        { zh: '五十，不行我就走了。', ko: '50위안, 안 되면 그냥 갈게요.', next: 'deal' },
      ] },
      counter: { npc: { zh: '好吧好吧，看你是外国朋友，六十块给你。', ko: '알았어요, 외국 친구니까 60위안에 줄게요.' }, options: [
        { zh: '五十，不行就算了。', ko: '50위안, 안 되면 말고요.', next: 'deal' },
        { zh: '好，六十就六十。', ko: '좋아요, 60위안으로 하죠.', next: 'deal' },
      ] },
      deal: { npc: { zh: '行行行，卖给你了！', ko: '알았어요, 팔게요!' }, end: '800위안 → 50~60위안! 흥정 성공 💸' },
    },
  },
  {
    id: 'rp-drinking', tag: 'business', special: true, level: 4, emoji: '🥂', title: '비즈니스 술자리 권주 거절', role: '나: 한국 회사 직원 · 상대: 중국 거래처 사장',
    goal: '체면을 지키면서 술을 정중히 거절하고, 분위기를 좋게 마무리하세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '来来来，欢迎欢迎！我们先干一杯！', ko: '자자, 환영합니다! 우선 한 잔 원샷합시다!' }, options: [
        { zh: '谢谢王总！为我们的合作干杯！', ko: '감사합니다 왕 사장님! 우리의 협력을 위해 건배!', next: 'second' },
        { zh: '不好意思，我对酒精过敏，我以茶代酒吧。', ko: '죄송하지만 알코올 알레르기가 있어서, 차로 대신할게요.', next: 'tea' },
      ] },
      tea: { npc: { zh: '一点儿都不能喝吗？就一杯！', ko: '조금도 못 마셔요? 딱 한 잔만!' }, options: [
        { zh: '真的不行，医生不让我喝。我用茶敬您一杯！', ko: '정말 안 돼요, 의사가 마시지 말래요. 차로 한 잔 올리겠습니다!', next: 'respect' },
      ] },
      second: { npc: { zh: '好！爽快！再来一杯，感情深，一口闷！', ko: '좋아! 시원하네! 한 잔 더, 정이 깊으면 원샷이지!' }, options: [
        { zh: '王总，我今天开车来的，不能再喝了。', ko: '사장님, 오늘 운전해서 와서 더는 못 마셔요.', next: 'drive' },
        { zh: '我酒量不好，喝一半可以吗？', ko: '제가 주량이 약해서, 반만 마셔도 될까요?', next: 'half' },
      ] },
      drive: { npc: { zh: '开车就不喝了，安全第一！', ko: '운전하면 마시지 마요, 안전이 제일!' }, options: [
        { zh: '谢谢您的理解！我用饮料再敬您一杯。', ko: '이해해 주셔서 감사합니다! 음료로 한 잔 더 올리겠습니다.', next: 'respect' },
      ] },
      half: { npc: { zh: '哈哈，好吧，随意随意！', ko: '하하, 좋아요, 편하게 마셔요!' }, options: [
        { zh: '谢谢王总，我敬您！祝我们合作愉快！', ko: '감사합니다, 한 잔 올립니다! 협력이 순조롭길!', next: 'respect' },
      ] },
      respect: { npc: { zh: '好！你们韩国朋友真有礼貌。以后我们多多合作！', ko: '좋아요! 한국 친구들은 정말 예의 바르네요. 앞으로 많이 협력합시다!' }, end: '체면도 지키고 술도 피했어요! 팁: 잔을 상대보다 낮게 부딪히면 존중의 표시예요. 🥂' },
    },
  },
  {
    id: 'rp-cilantro', tag: 'travel', special: true, level: 2, emoji: '🌿', title: '고수 빼 주세요! 맞춤 주문', role: '나: 손님 · 상대: 식당 종업원',
    goal: '고수·맵기·알레르기를 정확히 말해서 원하는 대로 주문하세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '您要点什么？', ko: '뭐 주문하시겠어요?' }, options: [
        { zh: '我要一碗牛肉面，不要香菜。', ko: '우육면 한 그릇이요, 고수는 빼 주세요.', next: 'spicy' },
        { zh: '我要一个炒饭。我对花生过敏。', ko: '볶음밥 하나요. 땅콩 알레르기가 있어요.', next: 'peanut' },
      ] },
      peanut: { npc: { zh: '好的，我告诉厨房不放花生。还要别的吗？', ko: '네, 주방에 땅콩 빼라고 할게요. 다른 거 더 필요하세요?' }, options: [
        { zh: '再来一碗汤，也不要放香菜。', ko: '국 한 그릇 더요, 그것도 고수 빼 주세요.', next: 'spicy' },
      ] },
      spicy: { npc: { zh: '要辣的吗？我们有微辣、中辣、特辣。', ko: '맵게 해 드릴까요? 약간 매운맛, 중간, 아주 매운맛 있어요.' }, options: [
        { zh: '微辣就行，我怕辣。', ko: '약간 매운맛이요, 매운 거 잘 못 먹어요.', next: 'confirm' },
        { zh: '不要辣的，谢谢。', ko: '안 맵게 해 주세요, 감사합니다.', next: 'confirm' },
      ] },
      confirm: { npc: { zh: '好的。（菜来了）您的菜，请慢用！', ko: '네. (음식 나옴) 주문하신 음식 나왔습니다!' }, options: [
        { zh: '不好意思，这里面有香菜。', ko: '죄송한데, 여기 고수가 들어 있어요.', next: 'redo' },
        { zh: '看起来很好吃，谢谢！', ko: '맛있어 보여요, 감사합니다!', next: 'end' },
      ] },
      redo: { npc: { zh: '真抱歉！我马上给您换一碗。', ko: '정말 죄송합니다! 바로 새로 갖다 드릴게요.' }, options: [
        { zh: '没关系，谢谢！', ko: '괜찮아요, 감사합니다!', next: 'end' },
      ] },
      end: { npc: { zh: '不客气，有需要再叫我！', ko: '천만에요, 필요하면 또 불러 주세요!' }, end: '원하는 대로 주문 성공! 🌿 不要香菜 하나만 외워도 여행이 편해져요.' },
    },
  },
  {
    id: 'rp-lost', tag: 'survival', special: true, level: 2, emoji: '🧭', title: '길 잃고 휴대폰 꺼졌을 때', role: '나: 여행자 · 상대: 지나가는 사람',
    goal: '도움을 요청해서 호텔로 돌아가는 방법을 알아내세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '（你迷路了，手机也没电了。）', ko: '(길을 잃었고 휴대폰 배터리도 나갔다. 지나가는 사람에게 말을 걸자.)' }, options: [
        { zh: '你好，请问，你能帮我一下吗？', ko: '안녕하세요, 저 좀 도와줄 수 있어요?', next: 'help' },
      ] },
      help: { npc: { zh: '可以，怎么了？', ko: '네, 무슨 일이에요?' }, options: [
        { zh: '我迷路了，手机没电了。', ko: '길을 잃었고, 휴대폰 배터리가 없어요.', next: 'where' },
      ] },
      where: { npc: { zh: '你要去哪儿？', ko: '어디 가려고요?' }, options: [
        { zh: '我住在北京饭店，这是酒店的名片。', ko: '베이징 호텔에 묵어요, 이게 호텔 명함이에요.', next: 'far' },
        { zh: '我能借你的手机打个电话吗？', ko: '전화 한 통만 빌려 써도 될까요?', next: 'phone' },
      ] },
      phone: { npc: { zh: '可以，你打吧。', ko: '네, 쓰세요.' }, options: [
        { zh: '谢谢！我给酒店打个电话。', ko: '감사합니다! 호텔에 전화할게요.', next: 'far' },
      ] },
      far: { npc: { zh: '北京饭店离这儿不远，坐地铁两站，或者打车十分钟。', ko: '베이징 호텔은 여기서 멀지 않아요, 지하철 두 정거장이나 택시로 10분이에요.' }, options: [
        { zh: '地铁站在哪儿？', ko: '지하철역은 어디예요?', next: 'subway' },
        { zh: '我打车吧，在哪儿能打到车？', ko: '택시 탈게요, 어디서 잡을 수 있어요?', next: 'taxi' },
      ] },
      subway: { npc: { zh: '一直往前走，看到银行就右拐，地铁站就在银行旁边。', ko: '쭉 가다가 은행 보이면 오른쪽, 지하철역은 은행 바로 옆이에요.' }, options: [
        { zh: '明白了，太感谢你了！', ko: '알겠어요, 정말 감사합니다!', next: 'end' },
      ] },
      taxi: { npc: { zh: '前面路口就有出租车，我带你过去吧。', ko: '앞 길목에 택시 있어요, 데려다줄게요.' }, options: [
        { zh: '你真是个好人，谢谢！', ko: '정말 좋은 분이시네요, 감사합니다!', next: 'end' },
      ] },
      end: { npc: { zh: '不客气，路上小心！', ko: '천만에요, 조심히 가요!' }, end: '무사히 호텔로! 🧭 팁: 호텔 명함은 항상 지갑에 넣어 두세요.' },
    },
  },
  {
    id: 'rp-business-card', tag: 'business', special: true, level: 3, emoji: '🤝', title: '첫 미팅 명함 교환', role: '나: 한국 회사 담당자 · 상대: 중국 거래처 매니저',
    goal: '인사·명함 교환·회사 소개를 하고 다음 일정을 잡으세요.',
    start: 'start',
    nodes: {
      start: { npc: { zh: '您好，欢迎来我们公司！我是市场部的李经理。', ko: '안녕하세요, 저희 회사에 오신 걸 환영합니다! 마케팅부 리 매니저입니다.' }, options: [
        { zh: '李经理您好！这是我的名片，请多关照。', ko: '리 매니저님 안녕하세요! 제 명함입니다, 잘 부탁드립니다.', next: 'card' },
      ] },
      card: { npc: { zh: '谢谢！这是我的名片。路上辛苦了吧？', ko: '감사합니다! 제 명함입니다. 오시느라 고생하셨죠?' }, options: [
        { zh: '不辛苦，一路都很顺利。', ko: '아니요, 오는 길 순조로웠어요.', next: 'intro' },
        { zh: '有点儿堵车，不过没关系。', ko: '차가 좀 막혔지만 괜찮습니다.', next: 'intro' },
      ] },
      intro: { npc: { zh: '请您简单介绍一下贵公司吧。', ko: '귀사를 간단히 소개해 주시겠어요?' }, options: [
        { zh: '我们公司主要做化妆品，在韩国很有名。', ko: '저희는 주로 화장품을 하고, 한국에서 유명합니다.', next: 'interest' },
        { zh: '我们是一家IT公司，主要做手机软件。', ko: '저희는 IT 회사이고, 주로 모바일 앱을 만듭니다.', next: 'interest' },
      ] },
      interest: { npc: { zh: '很好，我们对和贵公司合作很感兴趣。', ko: '좋네요, 귀사와 협력하는 데 관심이 많습니다.' }, options: [
        { zh: '太好了！下个星期我们再详细讨论，怎么样？', ko: '잘됐네요! 다음 주에 자세히 논의하는 게 어떨까요?', next: 'schedule' },
      ] },
      schedule: { npc: { zh: '没问题，下周三上午十点可以吗？', ko: '문제없습니다, 다음 주 수요일 오전 10시 괜찮으세요?' }, options: [
        { zh: '可以，那就下周三见。合作愉快！', ko: '좋습니다, 그럼 다음 주 수요일에 뵙겠습니다. 잘 부탁드려요!', next: 'end' },
      ] },
      end: { npc: { zh: '合作愉快！', ko: '잘 부탁드립니다!' }, end: '첫 미팅 성공! 🤝 명함은 두 손으로 주고받는 게 예의예요.' },
    },
  },
]

/** 전체 상황 미션: v0.3 미션(8번 이상으로 늘림) + v0.6 새 미션 26개 */
export const ROLEPLAYS: Roleplay[] = [...CLASSIC.map(lengthen), ...TRAVEL_MISSIONS, ...DATING_MISSIONS, ...BUSINESS_MISSIONS]
