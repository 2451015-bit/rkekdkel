import type {
  MoonlightBondChoiceKey,
  MoonlightBondEndingId,
  MoonlightBondEventState,
} from '../types/game';

export type MoonlightSpeakerId = 'sunshangxiang' | 'lyujun' | 'narrator';
export type MoonlightStyleKey = 'FLAME' | 'MOON';

export interface MoonlightDialogueLine {
  speaker: MoonlightSpeakerId;
  emotion: string;
  text: string;
}

export interface MoonlightChoiceDef {
  label: string;
  style: MoonlightStyleKey;
  toneBadge: string;
  affinityGain: number;
  summary: string;
  reactionLines: MoonlightDialogueLine[];
}

export interface MoonlightRewardBundle {
  gold?: number;
  food?: number;
  fame?: number;
  giftWine?: number;
  refinementStones?: number;
  recruitTickets?: number;
  promotionSeals?: number;
  masterBooks?: number;
  bondAffinity?: number;
  heroAffection?: number;
}

export interface MoonlightChapterDef {
  id: string;
  actNumber: number;
  hanja: string;
  title: string;
  subtitle: string;
  sceneTag: string;
  backdropUrl: string;
  moodLabel: string;
  lines: MoonlightDialogueLine[];
  choicePrompt: string;
  choices: Record<MoonlightBondChoiceKey, MoonlightChoiceDef>;
  firstClearRewards: MoonlightRewardBundle;
}

export interface MoonlightEndingDef {
  id: MoonlightBondEndingId;
  hanja: string;
  title: string;
  subtitle: string;
  conditionLabel: string;
  accentColor: string;
  backdropUrl: string;
  narration: string;
  bonusTitle: string;
  bonusLabel: string;
}

export interface MoonlightLetterDef {
  id: string;
  sender: 'sunshangxiang' | 'lyujun';
  recipient: string;
  unlockAct: number;
  title: string;
  sealLabel: string;
  dateLabel: string;
  body: string[];
  closing: string;
}

export interface MoonlightSynergyTierDef {
  level: 1 | 2 | 3;
  requiredActs: number;
  title: string;
  hanja: string;
  statsSummary: string;
  description: string;
}

export const MOONLIGHT_EVENT_PAIR_IDS = {
  sunshangxiang: 'sunshangxiang',
  lyujun: 'lyujun',
} as const;

export const MOONLIGHT_EVENT_META = {
  title: '홍염과 백봉 · 월하 인연전',
  hanja: '紅炎·白鳳 月下因緣傳',
  subtitle: '강동의 궁요희 손상향과 와룡 문하의 화극창 여준이 달빛 아래 나누는 다섯 막의 인연 서사.',
  heroBackdropUrl: '/src/assets/images/banquet_hall_2026_hd_1797867505860.jpg',
  sunshangxiangPortrait: '/src/assets/images/sunshangxiang_patch_hd_1798127996965.webp',
  lyujunPortrait: '/src/assets/images/hero_lyujun_1796747145905.webp',
};

export const MOONLIGHT_CHAPTERS: MoonlightChapterDef[] = [
  {
    id: 'act_1_moonlit_courtyard',
    actNumber: 1,
    hanja: '第一幕 · 月下演武',
    title: '달빛 연무장의 시위',
    subtitle: '화살촉과 화극이 스친 첫 밤, 서로의 눈빛에 새겨진 불꽃',
    sceneTag: '연무장 · 초저녁 달빛',
    backdropUrl: '/src/assets/images/duel_arena_2026_hd_1797838948289.jpg',
    moodLabel: '긴장 · 호기심',
    lines: [
      {
        speaker: 'narrator',
        emotion: '서막',
        text: '병사들의 함성이 멎은 심야의 연무장. 은빛 달 아래 시위를 당기는 소리와 묵직한 창바람이 교차한다.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '도발 · 웃음',
        text: '호오, 밤바람이 꽤 차가운데도 끝까지 버티네? 여포 장군의 장남이라더니 창끝이 제법 매섭잖아.',
      },
      {
        speaker: 'lyujun',
        emotion: '침착 · 경의',
        text: '소문으로만 듣던 강동의 궁요희께서 이리 빠르실 줄은 몰랐습니다. 화살 세 발이 한꺼번에 각도를 틀어 오다니… 제갈 스승님 팔진에서도 보기 드문 기교입니다.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '흥미 · 당당',
        text: '입에 발린 말은 사양할게! 그래도 아버지 이름만 내세우는 사내들과는 다르군. 눈빛에 오만함 대신 단단한 결기가 있어.',
      },
      {
        speaker: 'lyujun',
        emotion: '미소 · 진심',
        text: '그렇다면 예의를 갖추어 다시 한 수 청하겠습니다. 이번에는 활시위가 울리기 전에 제가 먼저 거리를 좁혀 보지요.',
      },
    ],
    choicePrompt: '첫 대련의 절정에서 어떤 태도로 호흡을 맞출까?',
    choices: {
      A: {
        label: '거침없이 정면 승부로 불꽃을 튀긴다',
        style: 'FLAME',
        toneBadge: '홍염 · 직진',
        affinityGain: 25,
        summary: '인연도 +25 · 열혈 서사(+1)',
        reactionLines: [
          {
            speaker: 'sunshangxiang',
            emotion: '환희 · 고양',
            text: '하하! 그래, 바로 그거야! 뒤로 물러서지 않고 정면으로 받아치는 사내는 오랜만인걸.',
          },
          {
            speaker: 'lyujun',
            emotion: '열정 · 공명',
            text: '기세를 양보하지 않으시는군요. 좋습니다, 화극과 화궁의 불꽃이 맞부딪히는 소리를 끝까지 들어봅시다!',
          },
        ],
      },
      B: {
        label: '달빛 아래 보폭을 맞추며 호흡을 읽는다',
        style: 'MOON',
        toneBadge: '월하 · 교감',
        affinityGain: 25,
        summary: '인연도 +25 · 달빛 서사(+1)',
        reactionLines: [
          {
            speaker: 'lyujun',
            emotion: '감탄 · 온화',
            text: '숨소리 하나만으로 다음 걸음을 아시는군요. 마치 오래전부터 합을 맞춰온 전우 같습니다.',
          },
          {
            speaker: 'sunshangxiang',
            emotion: '설렘 · 옅은 미소',
            text: '…흥, 내 박자에 그렇게 부드럽게 맞춰주는 사람은 처음이야. 다음엔 내가 먼저 숨을 맞춰줄게.',
          },
        ],
      },
    },
    firstClearRewards: {
      gold: 1800,
      food: 1200,
      fame: 25,
      giftWine: 2,
      bondAffinity: 25,
      heroAffection: 6,
    },
  },
  {
    id: 'act_2_trigrams_and_bow',
    actNumber: 2,
    hanja: '第二幕 · 八陣問答',
    title: '팔진과 궁술의 문답',
    subtitle: '서고 등불 아래 펼쳐진 지도, 무예 뒤에 숨겨진 지혜의 대화',
    sceneTag: '영웅전 서고 · 등불 밤',
    backdropUrl: '/src/assets/images/hero_hall_2026_hd_1797867506218.jpg',
    moodLabel: '신뢰 · 존중',
    lines: [
      {
        speaker: 'narrator',
        emotion: '전개',
        text: '다음 날 밤, 두 사람은 탁자 위의 강동 수군 지도를 사이에 두고 서로의 병법서를 펼쳐 놓았다.',
      },
      {
        speaker: 'lyujun',
        emotion: '진지 · 설명',
        text: '화공의 강점은 속도가 아니라 적의 시선이 흩어지는 찰나입니다. 여아가 시위로 시선을 붙잡으면, 창대가 비어 버린 측면을 뚫는 구도가 가장 이상적이지요.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '놀람 · 미소',
        text: '잠깐, 그 배치라면 내 궁기병이 적을 몰아넣고 네 기병이 빈틈을 닫아 버리는 거잖아? 오라버니 주유 공근의 수전 진법과도 통하네!',
      },
      {
        speaker: 'lyujun',
        emotion: '따뜻한 웃음',
        text: '여포와 초선의 아들로서 늘 “힘만 믿는다”는 시선을 견뎌 왔습니다. 하지만 상향 님께서는 제 글씨와 포진까지 꼼꼼히 읽어 주시는군요.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '솔직 · 다정',
        text: '나도 “강동의 철부지 공주” 소리 많이 들었거든. 그래서 알지, 겉모습 뒤에 얼마나 치열하게 버티고 있는지.',
      },
    ],
    choicePrompt: '서고의 등불이 잦아드는 순간, 어떤 대화를 이어갈까?',
    choices: {
      A: {
        label: '다음 전장의 선봉을 함께 맡자고 약속한다',
        style: 'FLAME',
        toneBadge: '홍염 · 맹약',
        affinityGain: 25,
        summary: '인연도 +25 · 열혈 서사(+1)',
        reactionLines: [
          {
            speaker: 'sunshangxiang',
            emotion: '결의 · 미소',
            text: '좋아, 다음 전투에서 누가 먼저 적장을 쓰러뜨리나 내기하자! 진 사람은 두강주 한 독 쏘는 거야.',
          },
          {
            speaker: 'lyujun',
            emotion: '유쾌 · 호응',
            text: '그 내기라면 기꺼이 받아들이겠습니다. 다만 진 쪽이 이긴 쪽에게 술을 따라 주는 걸로 하지요.',
          },
        ],
      },
      B: {
        label: '직접 쓴 깃털 화살표 메모를 건네며 응원한다',
        style: 'MOON',
        toneBadge: '월하 · 배려',
        affinityGain: 25,
        summary: '인연도 +25 · 달빛 서사(+1)',
        reactionLines: [
          {
            speaker: 'lyujun',
            emotion: '감동 · 소중함',
            text: '이토록 정성스러운 주석이라니… 제갈 스승님의 병서 옆에 가장 소중히 보관하겠습니다.',
          },
          {
            speaker: 'sunshangxiang',
            emotion: '수줍음 · 호감',
            text: '별로 대단한 것도 아니야! 그냥 네가 밤늦게까지 무리하지 말고 좀 빨리 잤으면 해서 쓴 것뿐이라고.',
          },
        ],
      },
    },
    firstClearRewards: {
      gold: 2200,
      food: 1500,
      fame: 30,
      refinementStones: 4,
      giftWine: 2,
      bondAffinity: 25,
      heroAffection: 7,
    },
  },
  {
    id: 'act_3_lantern_banquet',
    actNumber: 3,
    hanja: '第三幕 · 酒樓盟誓',
    title: '주루의 술잔과 속마음',
    subtitle: '홍등 아래 나눈 두강주 한 잔, 가문의 무게를 내려놓은 시간',
    sceneTag: '연회장 누각 · 홍등 아래',
    backdropUrl: '/src/assets/images/banquet_hall_2026_hd_1797867505860.jpg',
    moodLabel: '온기 · 설렘',
    lines: [
      {
        speaker: 'narrator',
        emotion: '전환',
        text: '연회의 떠들썩한 풍악이 멀어진 높은 누각 난간. 붉은 초롱불이 강물 위로 길게 번져 나간다.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '차분 · 회상',
        text: '전장에 서면 두렵지 않아. 그런데 가끔은… 내가 정말 손씨 가문이 바라는 대로 잘 가고 있는 건지 모르겠을 때가 있어.',
      },
      {
        speaker: 'lyujun',
        emotion: '진지 · 위로',
        text: '저도 그렇습니다. 어머니께서는 제게 따뜻한 가정을 주셨지만, 사람들은 언제나 제 등 뒤에서 아버지의 그림자를 먼저 봅니다.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '시선 고정 · 진심',
        text: '적어도 내 눈에는 누구의 그림자도 안 보여. 지금 내 앞에서 잔을 들어 주는 너, 여준 백봉 그대로가 보일 뿐이야.',
      },
      {
        speaker: 'lyujun',
        emotion: '깊은 울림 · 붉어진 볼',
        text: '상향 님… 그 말씀 한마디가 백 권의 칭찬보다 무겁고 따뜻하게 가슴에 남습니다.',
      },
    ],
    choicePrompt: '홍등이 흔들리는 난간에서 어떤 잔을 권할까?',
    choices: {
      A: {
        label: '“우리 둘만의 이름을 천하에 새기자”며 건배한다',
        style: 'FLAME',
        toneBadge: '홍염 · 포부',
        affinityGain: 30,
        summary: '인연도 +30 · 열혈 서사(+1)',
        reactionLines: [
          {
            speaker: 'sunshangxiang',
            emotion: '벅참 · 환한 웃음',
            text: '누구의 딸, 누구의 아들이 아니라 손상향과 여준으로! 그 건배, 평생 기억해 둘게.',
          },
          {
            speaker: 'lyujun',
            emotion: '다짐 · 미소',
            text: '제 이름이 상향 님 곁에 나란히 불릴 수 있다면, 그보다 영광스러운 전설은 없겠지요.',
          },
        ],
      },
      B: {
        label: '말없이 나란히 서서 강바람을 맞으며 어깨를 기댄다',
        style: 'MOON',
        toneBadge: '월하 · 안식',
        affinityGain: 30,
        summary: '인연도 +30 · 달빛 서사(+1)',
        reactionLines: [
          {
            speaker: 'lyujun',
            emotion: '평온 · 소중함',
            text: '말이 필요 없는 밤이 있다는 걸 오늘 처음 알았습니다. 이 바람이 오래 멈추어 주면 좋겠군요.',
          },
          {
            speaker: 'sunshangxiang',
            emotion: '미소 · 편안함',
            text: '나도… 네 옆에서는 칼을 내려놓아도 괜찮을 것 같은 기분이 들어.',
          },
        ],
      },
    },
    firstClearRewards: {
      gold: 2600,
      food: 1800,
      fame: 40,
      giftWine: 3,
      masterBooks: 40,
      bondAffinity: 30,
      heroAffection: 8,
    },
  },
  {
    id: 'act_4_crimson_twin_dance',
    actNumber: 4,
    hanja: '第四幕 · 紅炎雙舞',
    title: '화염의 쌍무 · 협공 수련',
    subtitle: '성을 수놓는 불화살과 화극의 회전, 완벽한 합동기의 탄생',
    sceneTag: '성채 외성 · 석양과 여명 사이',
    backdropUrl: '/src/assets/images/backdrop_citadel_1794960463660.webp',
    moodLabel: '격정 · 호흡',
    lines: [
      {
        speaker: 'narrator',
        emotion: '절정 전야',
        text: '북소리와 함께 붉은 불꽃이 성벽 앞 들판을 가른다. 두 사람의 시선이 마주치는 순간, 하나의 기술이 완성되려 한다.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '날카로운 집중',
        text: '백봉! 내가 하늘로 불비(火雨)를 쏟아부으면, 붉은 연막 한가운데로 치고 들어와 줄 수 있어?',
      },
      {
        speaker: 'lyujun',
        emotion: '흔들림 없는 확신',
        text: '상향 님께서 쏘신 화살이라면 불길 속에서도 길을 찾을 수 있습니다. 제 등 뒤는 온전히 맡기겠습니다.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '뜨거운 신뢰',
        text: '좋아! 내 마지막 화살이 네 창끝을 비출 거야. 간다, 강동과 와룡 문하의 합동 비기 — 홍염백봉(紅炎白鳳)!',
      },
      {
        speaker: 'narrator',
        emotion: '장관',
        text: '수십 갈래 불화살이 궤적을 그리며 떨어지고, 그 틈을 가른 흰 봉황의 창격이 과녁을 단숨에 갈랐다. 병사들 사이에서 우레 같은 환호가 터져 나왔다.',
      },
    ],
    choicePrompt: '합동기 성공 직후, 서로에게 어떤 한마디를 건넬까?',
    choices: {
      A: {
        label: '“완벽했어! 전장에서도 이대로 돌파하자!”',
        style: 'FLAME',
        toneBadge: '홍염 · 전의',
        affinityGain: 30,
        summary: '인연도 +30 · 열혈 서사(+1)',
        reactionLines: [
          {
            speaker: 'sunshangxiang',
            emotion: '자부심 · 쾌활',
            text: '이 합이라면 어떤 명장이라도 혀를 내두르겠지! 우리 둘의 무명을 천하가 다시 보게 될 거야.',
          },
          {
            speaker: 'lyujun',
            emotion: '굳은 맹세',
            text: '상향 님과 함께라면 열 배의 대군 앞에서도 조금도 물러서지 않겠습니다.',
          },
        ],
      },
      B: {
        label: '땀을 닦아 주며 “다친 곳은 없느냐”고 먼저 살핀다',
        style: 'MOON',
        toneBadge: '월하 · 염려',
        affinityGain: 30,
        summary: '인연도 +30 · 달빛 서사(+1)',
        reactionLines: [
          {
            speaker: 'sunshangxiang',
            emotion: '감동 · 붉어진 얼굴',
            text: '야, 갑자기 그렇게 가까이서 손수건을 건네면 어떡해… 바보, 넌 멀쩡해?',
          },
          {
            speaker: 'lyujun',
            emotion: '온화 · 미소',
            text: '저는 괜찮습니다. 다만 상향 님께서 웃으시는 모습을 보니 오늘 수련의 피로가 단번에 사라지네요.',
          },
        ],
      },
    },
    firstClearRewards: {
      gold: 3200,
      food: 2200,
      fame: 50,
      refinementStones: 6,
      recruitTickets: 2,
      bondAffinity: 30,
      heroAffection: 9,
    },
  },
  {
    id: 'act_5_moonlight_oath',
    actNumber: 5,
    hanja: '第五幕 · 月下誓約',
    title: '백봉과 요희의 언약',
    subtitle: '보름달 아래 건넨 붉은 매듭과 백옥 장식, 영원히 기억될 인연',
    sceneTag: '연회 정원 · 보름달 밤',
    backdropUrl: '/src/assets/images/backdrop_banquet_hall_1797048137392.webp',
    moodLabel: '서약 · 여운',
    lines: [
      {
        speaker: 'narrator',
        emotion: '대단원',
        text: '다섯 번째 밤, 중천에 뜬 둥근 달빛이 정원의 못 위에 은가루처럼 쏟아진다. 두 사람은 조용히 마주 섰다.',
      },
      {
        speaker: 'lyujun',
        emotion: '진심 · 정중',
        text: '어머니께서 주신 백옥 매듭입니다. 평온한 시절에도, 거친 바람이 부는 전장에서도 상향 님의 무사를 빌고 싶어 준비했습니다.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '벅참 · 다정',
        text: '…그럼 이건 내 붉은 활끈으로 엮은 팔찌야. 시위처럼 팽팽하게 흔들리지 않고, 언제든 내게 돌아올 길잡이가 되어 줄 거야.',
      },
      {
        speaker: 'lyujun',
        emotion: '미소 · 맹세',
        text: '이 난세가 끝나고 꽃이 피는 봄이 오면, 그때는 칼과 활 대신 함께 강동의 뱃길을 따라 노을을 보러 갑시다.',
      },
      {
        speaker: 'sunshangxiang',
        emotion: '눈부신 미소',
        text: '약속이야, 여준. 천하가 아무리 시끄러워져도… 네가 돌아올 자리는 내가 꼭 지켜 둘게.',
      },
    ],
    choicePrompt: '보름달 아래 두 사람의 서약을 어떤 이름으로 기록할까?',
    choices: {
      A: {
        label: '“천하를 비추는 불꽃의 쌍성(雙星)으로”',
        style: 'FLAME',
        toneBadge: '홍염 · 영원',
        affinityGain: 40,
        summary: '인연도 +40 · 열혈 서사(+1)',
        reactionLines: [
          {
            speaker: 'sunshangxiang',
            emotion: '강렬한 미소',
            text: '그래! 꺼지지 않는 두 개의 불꽃처럼, 어떤 어둠 속에서도 서로를 가장 먼저 찾아내자.',
          },
          {
            speaker: 'lyujun',
            emotion: '깊은 맹약',
            text: '우리의 이야기가 훗날 사서에 실린다면, 난세를 밝힌 가장 뜨거운 인연으로 기억되겠지요.',
          },
        ],
      },
      B: {
        label: '“고요한 달빛을 함께 나누는 지음(知音)으로”',
        style: 'MOON',
        toneBadge: '월하 · 평온',
        affinityGain: 40,
        summary: '인연도 +40 · 달빛 서사(+1)',
        reactionLines: [
          {
            speaker: 'lyujun',
            emotion: '따뜻한 울림',
            text: '소리 없이도 마음이 통하는 사람이 곁에 있다는 것… 이제야 비로소 두려울 게 없습니다.',
          },
          {
            speaker: 'sunshangxiang',
            emotion: '조용한 행복',
            text: '오늘 달이 정말 밝네. …이 밤을 영원히 잊지 못할 것 같아.',
          },
        ],
      },
    },
    firstClearRewards: {
      gold: 4500,
      food: 3000,
      fame: 80,
      giftWine: 5,
      recruitTickets: 3,
      promotionSeals: 2,
      masterBooks: 80,
      bondAffinity: 40,
      heroAffection: 12,
    },
  },
];

export const MOONLIGHT_ENDINGS: MoonlightEndingDef[] = [
  {
    id: 'flame_twin_stars',
    hanja: '紅炎雙星',
    title: '불꽃 같은 쌍성(雙星)',
    subtitle: '정면 돌파와 뜨거운 포부가 빚어낸 전설의 연분',
    conditionLabel: '홍염(열혈) 선택지 4회 이상 선택',
    accentColor: '#FB923C',
    backdropUrl: '/src/assets/images/backdrop_citadel_1794960463660.webp',
    narration:
      '두 사람의 무용은 강동에서 중원까지 들불처럼 번졌다. 불화살이 하늘을 가르던 자리마다 흰 봉황의 창극이 길을 열었고, 후세 사람들은 그들을 난세를 태운 가장 눈부신 쌍성이라 노래했다.',
    bonusTitle: '쌍성의 열기',
    bonusLabel: '열혈 결말 달성 · 재도전으로 다른 결말 수집 가능',
  },
  {
    id: 'moonlit_confidants',
    hanja: '月下知音',
    title: '달빛을 나눈 지음(知音)',
    subtitle: '말없는 배려와 깊은 이해가 엮어낸 영원한 안식처',
    conditionLabel: '월하(교감) 선택지 4회 이상 선택',
    accentColor: '#A78BFA',
    backdropUrl: '/src/assets/images/backdrop_banquet_hall_1797048137392.webp',
    narration:
      '전쟁의 북소리가 잦아든 밤이면 언제나 두 개의 등불이 나란히 켜졌다. 서찰에 담긴 짧은 안부와 붉은 활끈 매듭, 백옥 장식은 두 사람이 세월을 건너 서로를 지켜 낸 가장 따뜻한 증거가 되었다.',
    bonusTitle: '월하의 울림',
    bonusLabel: '달빛 결말 달성 · 재도전으로 다른 결말 수집 가능',
  },
  {
    id: 'blade_and_bow_comrades',
    hanja: '弓戟同心',
    title: '난세를 가르는 전우(戰友)',
    subtitle: '불꽃과 달빛이 조화를 이룬 가장 단단한 동반자',
    conditionLabel: '홍염과 월하 선택지를 균형 있게 선택',
    accentColor: '#F2C15A',
    backdropUrl: '/src/assets/images/banquet_hall_2026_hd_1797867505860.jpg',
    narration:
      '치열한 낮에는 누구보다 믿음직한 궁수와 창장으로, 고요한 밤에는 마음을 털어놓는 벗으로. 손상향과 여준은 열정과 절제 사이에서 가장 완전한 균형을 찾아 천하 평정의 길을 끝까지 함께 걸었다.',
    bonusTitle: '동심의 균형',
    bonusLabel: '균형 결말 달성 · 재도전으로 다른 결말 수집 가능',
  },
];

export const MOONLIGHT_LETTERS: MoonlightLetterDef[] = [
  {
    id: 'letter_1_bowstring',
    sender: 'sunshangxiang',
    recipient: '여준 백봉 님께',
    unlockAct: 2,
    title: '서고에서 주운 화살 깃털에 대해',
    sealLabel: '강동 요희',
    dateLabel: '제2막 완료 후 해금',
    body: [
      '여준, 어젯밤 서고 탁자에 네가 남겨 둔 주석지를 다시 읽어 봤어. 원래 남의 조언은 잘 안 듣는 편인데, 이상하게 네 글씨는 자꾸 눈이 가더라.',
      '부서진 내 화살 깃털을 깔끔하게 묶어 둔 걸 보고 조금 웃었어. 다음엔 부러뜨리지 않고 과녁 한복판에 꽂을 테니, 옆에서 똑바로 보고 있어.',
    ],
    closing: '— 연무장 쪽에서 기다릴게, 손상향',
  },
  {
    id: 'letter_2_lantern_wine',
    sender: 'lyujun',
    recipient: '손상향 여아 님께',
    unlockAct: 4,
    title: '홍염백봉 수련을 마친 밤에',
    sealLabel: '백봉 여준',
    dateLabel: '제4막 완료 후 해금',
    body: [
      '오늘 합동기 시연을 마치고 돌아오니 손끝이 아직 뜨겁습니다. 아버지와 어머니께도 서신으로 “강동의 하늘을 가르는 훌륭한 짝을 만났다”고 자랑삼아 적었습니다.',
      '내일은 무거운 갑옷을 잠시 벗고 두강주 대신 따뜻한 차 한 잔 준비해 두겠습니다. 다친 데는 없는지 꼭 들려주십시오.',
    ],
    closing: '— 언제나 상향 님의 무사를 빌며, 여준 올림',
  },
  {
    id: 'letter_3_spring_river',
    sender: 'sunshangxiang',
    recipient: '나의 백봉에게',
    unlockAct: 5,
    title: '봄이 오면 강동 뱃길로',
    sealLabel: '월하 서약',
    dateLabel: '제5막 완주 후 해금',
    body: [
      '백옥 매듭, 잘 지니고 있어. 활시위를 당길 때마다 손목에 닿아 마음이 차분해져. 네 덕분에 칼과 활 너머에도 지킬 만한 계절이 있다는 걸 알게 됐어.',
      '천하가 잠잠해지는 날 가장 먼저 오라버니께 허락을 받아 둘게. 그땐 우리 둘이서, 아무도 서두르지 않는 봄 강물 위로 노을을 보러 가자.',
    ],
    closing: '— 변치 않는 약속을 담아, 상향',
  },
];

export const MOONLIGHT_SYNERGY_TIERS: MoonlightSynergyTierDef[] = [
  {
    level: 1,
    requiredActs: 1,
    title: '달빛의 조우',
    hanja: '月下初遇',
    statsSummary: '손상향·여준 인연도 +25 · 전투 우정도 보정 개방',
    description: '제1막 달빛 연무장을 완료하면 두 장수의 공식 인연이 활성화되어 서막 버프가 열립니다.',
  },
  {
    level: 2,
    requiredActs: 3,
    title: '홍등의 서약',
    hanja: '紅燈知音',
    statsSummary: '손상향·여준 공격 +6% · 치명타 +5% · 우정도 상승',
    description: '제3막 주루의 맹세까지 마치면 강동의 불꽃과 와룡의 팔진이 공명합니다.',
  },
  {
    level: 3,
    requiredActs: 5,
    title: '홍염백봉 · 영원한 맹약',
    hanja: '紅炎白鳳',
    statsSummary: '동시 출정 시 공격·치명타 +9% · 화속성 공명 상승 · 완주 특전 해금',
    description: '다섯 막을 모두 완주하면 최종 인연 칭호와 3종 후일담 서신, 완주 대포상이 개방됩니다.',
  },
];

export const MOONLIGHT_GRAND_REWARD: MoonlightRewardBundle = {
  gold: 8000,
  food: 5000,
  fame: 120,
  giftWine: 12,
  refinementStones: 15,
  recruitTickets: 5,
  promotionSeals: 3,
  masterBooks: 120,
  bondAffinity: 60,
  heroAffection: 15,
};

export function createDefaultMoonlightBondState(): MoonlightBondEventState {
  return {
    clearedChapterIds: [],
    choicesByChapter: {},
    unlockedEndingIds: [],
    activeEndingId: undefined,
    storyAffinity: 0,
    grandRewardClaimed: false,
    readLetterIds: [],
    lastPlayedChapterId: undefined,
  };
}

export function normalizeMoonlightBondState(
  raw?: Partial<MoonlightBondEventState> | null
): MoonlightBondEventState {
  if (!raw || typeof raw !== 'object') return createDefaultMoonlightBondState();
  const validChapterIds = new Set(MOONLIGHT_CHAPTERS.map((c) => c.id));
  const validEndingIds = new Set<MoonlightBondEndingId>(MOONLIGHT_ENDINGS.map((e) => e.id));
  const validLetterIds = new Set(MOONLIGHT_LETTERS.map((l) => l.id));

  const clearedChapterIds = Array.isArray(raw.clearedChapterIds)
    ? Array.from(new Set(raw.clearedChapterIds.filter((id) => validChapterIds.has(id))))
    : [];

  const choicesByChapter: Record<string, MoonlightBondChoiceKey> = {};
  if (raw.choicesByChapter && typeof raw.choicesByChapter === 'object') {
    for (const [k, v] of Object.entries(raw.choicesByChapter)) {
      if (validChapterIds.has(k) && (v === 'A' || v === 'B')) {
        choicesByChapter[k] = v;
      }
    }
  }

  const unlockedEndingIds = Array.isArray(raw.unlockedEndingIds)
    ? Array.from(
        new Set(
          raw.unlockedEndingIds.filter((id): id is MoonlightBondEndingId =>
            validEndingIds.has(id as MoonlightBondEndingId)
          )
        )
      )
    : [];

  const activeEndingId =
    raw.activeEndingId && validEndingIds.has(raw.activeEndingId)
      ? raw.activeEndingId
      : undefined;

  const readLetterIds = Array.isArray(raw.readLetterIds)
    ? Array.from(new Set(raw.readLetterIds.filter((id) => validLetterIds.has(id))))
    : [];

  return {
    clearedChapterIds,
    choicesByChapter,
    unlockedEndingIds,
    activeEndingId,
    storyAffinity: typeof raw.storyAffinity === 'number' && Number.isFinite(raw.storyAffinity) ? Math.max(0, Math.round(raw.storyAffinity)) : 0,
    grandRewardClaimed: Boolean(raw.grandRewardClaimed),
    readLetterIds,
    lastPlayedChapterId:
      raw.lastPlayedChapterId && validChapterIds.has(raw.lastPlayedChapterId)
        ? raw.lastPlayedChapterId
        : undefined,
  };
}

export function computeMoonlightEnding(
  choicesByChapter: Record<string, MoonlightBondChoiceKey>
): MoonlightBondEndingId {
  let flameCount = 0;
  let moonCount = 0;
  for (const ch of MOONLIGHT_CHAPTERS) {
    const key = choicesByChapter[ch.id];
    if (!key) continue;
    const style = ch.choices[key].style;
    if (style === 'FLAME') flameCount += 1;
    else moonCount += 1;
  }
  if (flameCount >= 4) return 'flame_twin_stars';
  if (moonCount >= 4) return 'moonlit_confidants';
  return 'blade_and_bow_comrades';
}

export function getMoonlightChoiceCounts(
  choicesByChapter: Record<string, MoonlightBondChoiceKey>
): { flame: number; moon: number } {
  let flame = 0;
  let moon = 0;
  for (const ch of MOONLIGHT_CHAPTERS) {
    const key = choicesByChapter[ch.id];
    if (!key) continue;
    if (ch.choices[key].style === 'FLAME') flame += 1;
    else moon += 1;
  }
  return { flame, moon };
}

export function getMoonlightSynergyLevel(clearedCount: number): 0 | 1 | 2 | 3 {
  if (clearedCount >= 5) return 3;
  if (clearedCount >= 3) return 2;
  if (clearedCount >= 1) return 1;
  return 0;
}

export function getMoonlightUnclaimedCount(raw?: Partial<MoonlightBondEventState> | null): number {
  const s = normalizeMoonlightBondState(raw);
  const remainingActs = Math.max(0, MOONLIGHT_CHAPTERS.length - s.clearedChapterIds.length);
  const grandReady = s.clearedChapterIds.length >= MOONLIGHT_CHAPTERS.length && !s.grandRewardClaimed ? 1 : 0;
  return remainingActs + grandReady;
}

export function formatMoonlightRewardSummary(rewards: MoonlightRewardBundle): string {
  const parts: string[] = [];
  if (rewards.gold) parts.push(`은화 ${rewards.gold.toLocaleString()}`);
  if (rewards.food) parts.push(`군량 ${rewards.food.toLocaleString()}`);
  if (rewards.fame) parts.push(`명성 +${rewards.fame}`);
  if (rewards.giftWine) parts.push(`두강주 ${rewards.giftWine}병`);
  if (rewards.refinementStones) parts.push(`연마석 ${rewards.refinementStones}`);
  if (rewards.recruitTickets) parts.push(`등용권 ${rewards.recruitTickets}`);
  if (rewards.promotionSeals) parts.push(`승급인장 ${rewards.promotionSeals}`);
  if (rewards.masterBooks) parts.push(`명장비결 ${rewards.masterBooks}`);
  if (rewards.bondAffinity) parts.push(`인연도 +${rewards.bondAffinity}`);
  if (rewards.heroAffection) parts.push(`호감도 +${rewards.heroAffection}`);
  return parts.join(' · ');
}
