import type { Level } from '../types'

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

export interface Roleplay {
  id: string
  level: Level
  emoji: string
  title: string
  role: string
  goal: string
  start: string
  nodes: Record<string, RoleNode>
}

export const ROLEPLAYS: Roleplay[] = [
  {
    id: 'rp-restaurant', level: 1, emoji: '🍜', title: '식당 주문', role: '나: 손님 · 상대: 종업원',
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
    id: 'rp-taxi', level: 2, emoji: '🚕', title: '택시로 호텔 가기', role: '나: 승객 · 상대: 택시 기사',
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
    id: 'rp-shopping', level: 2, emoji: '👕', title: '옷 사며 흥정하기', role: '나: 손님 · 상대: 점원',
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
    id: 'rp-hotel', level: 3, emoji: '🏨', title: '호텔 체크인과 문제 해결', role: '나: 투숙객 · 상대: 프런트 직원',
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
    id: 'rp-doctor', level: 3, emoji: '🩺', title: '병원 진료', role: '나: 환자 · 상대: 의사',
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
    id: 'rp-interview', level: 4, emoji: '💼', title: '취업 면접', role: '나: 지원자 · 상대: 면접관',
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
]
