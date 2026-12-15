import type { AnimalName, GroupId } from '@/lib/calculator';

export interface GroupDetail {
  id: GroupId;
  nameKo: string;
  nameEn: string;
  emoji: string;
  tagline: string;
  accentColor: string;
  animals: AnimalName[];
  coreValues: string[];
  summary: string;
  decisionStyle: string;
  motivation: string;
  communicationTip: string;
}

export const GROUPS: Record<GroupId, GroupDetail> = {
  moon: {
    id: 'moon',
    nameKo: '달 그룹',
    nameEn: 'MOON',
    emoji: '🌙',
    tagline: '배려와 조화, 사람 사이의 온기를 중시하는 관계 지향형',
    accentColor: '#a8b8e8',
    animals: ['흑표범', '아기사슴', '양', '너구리'],
    coreValues: ['조화와 공감', '신뢰와 배려', '집단 속 안정감', '좋은 사람이라는 평가'],
    summary:
      '달 그룹은 세상의 중심을 "사람과 관계"에 둡니다. 상대의 감정을 민감하게 읽어내고 갈등을 부드럽게 완충하는 능력이 뛰어나며, 누군가에게 도움이 되거나 함께 호흡할 때 가장 큰 보람을 느낍니다.',
    decisionStyle:
      '논리적 효율만 따지기보다 "이 선택이 주변 사람에게 어떤 영향을 미칠까"를 먼저 살핍니다. 신뢰할 수 있는 사람의 의견과 공감을 얻었을 때 확신을 갖습니다.',
    motivation:
      '진심 어린 감사, 따뜻한 인정, "당신 덕분에 분위기가 좋아졌다"는 격려가 강력한 원동력이 됩니다.',
    communicationTip:
      '결론만 차갑게 전달하기보다 배경과 의도를 부드럽게 공유해 주면 훨씬 깊고 안정적인 신뢰가 쌓입니다.',
  },
  earth: {
    id: 'earth',
    nameKo: '지구 그룹',
    nameEn: 'EARTH',
    emoji: '🌍',
    tagline: '현실 감각과 자기 페이스로 결과를 만드는 실리 지향형',
    accentColor: '#8fbf9f',
    animals: ['늑대', '원숭이', '코알라', '호랑이'],
    coreValues: ['명확한 결과', '독립적 페이스', '합리적 실리', '약속과 책임'],
    summary:
      '지구 그룹은 발을 단단히 땅에 딛고 현실을 바라봅니다. 추상적인 이상보다 눈에 보이는 성과와 실질적인 효율을 중시하며, 자신의 리듬과 영역이 존중받을 때 가장 안정적인 역량을 발휘합니다.',
    decisionStyle:
      '감정보다 근거와 실현 가능성을 따집니다. 목표·기한·이득이 분명할수록 의사결정이 빠르고 단호합니다.',
    motivation:
      '노력에 걸맞은 공정한 보상, 구체적인 성취 지표, 그리고 간섭 없이 맡겨 주는 자율성이 큰 동기가 됩니다.',
    communicationTip:
      '에둘러 말하기보다 핵심 결론과 이유를 간결하게 제시하고, 상대의 시간과 페이스를 존중하는 태도가 효과적입니다.',
  },
  sun: {
    id: 'sun',
    nameKo: '태양 그룹',
    nameEn: 'SUN',
    emoji: '☀️',
    tagline: '독창적 에너지와 직관으로 길을 여는 목표·개성 지향형',
    accentColor: '#e8b85c',
    animals: ['페가수스', '코끼리', '치타', '사자'],
    coreValues: ['자유와 스케일', '직관과 열정', '주도적 성취', '남다른 개성'],
    summary:
      '태양 그룹은 스스로 빛을 내듯 강렬한 에너지와 존재감을 지닙니다. 기존의 틀에 갇히기보다 자신만의 이상과 큰 그림을 향해 과감히 나아가며, 주변에 활력과 영감을 불어넣는 힘이 있습니다.',
    decisionStyle:
      '세세한 제약보다 전체적인 비전과 직관을 신뢰합니다. "가슴이 뛰는가", "내가 주도할 수 있는가"가 중요한 기준이 됩니다.',
    motivation:
      '도전적인 무대, 독창성을 인정받는 순간, 그리고 "역시 당신답다"는 품격 있는 찬사가 열정을 끌어올립니다.',
    communicationTip:
      '세부 규제로 옥죄기보다 큰 방향과 기대를 먼저 전해 주고, 실행 방식의 자유도를 열어 두면 최고의 결과를 냅니다.',
  },
};

export const GROUP_LIST: GroupDetail[] = [GROUPS.moon, GROUPS.earth, GROUPS.sun];
