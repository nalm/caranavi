import type { FiveElement, GroupId } from '@/lib/calculator';
import type { FullCharacterProfile } from '@/lib/data';

export interface CompatibilitySection {
  title: string;
  badge: string;
  description: string;
}

export interface CompatibilityReport {
  score: number;
  grade: string;
  headline: string;
  summary: string;
  sections: {
    group: CompatibilitySection;
    animal: CompatibilitySection;
    element: CompatibilitySection;
  };
  tips: string[];
}

const GENERATING_CYCLE: Record<FiveElement, FiveElement> = {
  목: '화',
  화: '토',
  토: '금',
  금: '수',
  수: '목',
};

const OVERCOMING_CYCLE: Record<FiveElement, FiveElement> = {
  목: '토',
  토: '수',
  수: '화',
  화: '금',
  금: '목',
};

function analyzeGroupPair(a: GroupId, b: GroupId): { scoreDelta: number; section: CompatibilitySection; tip: string } {
  if (a === b) {
    if (a === 'moon') {
      return {
        scoreDelta: 12,
        section: {
          title: '3분류 궁합 · 달(MOON) × 달(MOON)',
          badge: '깊은 공감대',
          description:
            '두 사람 모두 관계와 배려를 최우선으로 두어 정서적 온도가 매우 잘 맞습니다. 서로의 마음을 빠르게 알아채고 다정한 신뢰를 쌓기 좋습니다.',
        },
        tip: '서로 눈치를 보며 속마음을 삼키기 쉬우므로, 가끔은 솔직한 기준을 먼저 꺼내 놓는 편이 좋습니다.',
      };
    }
    if (a === 'earth') {
      return {
        scoreDelta: 11,
        section: {
          title: '3분류 궁합 · 지구(EARTH) × 지구(EARTH)',
          badge: '안정적 파트너십',
          description:
            '현실 감각과 독립적 페이스를 서로 존중해 불필요한 감정 소모가 적습니다. 목표와 약속을 지키며 차분하게 신뢰를 쌓는 실속 있는 조합입니다.',
        },
        tip: '각자의 영역을 지키다 거리가 멀어지지 않도록, 주기적으로 감정과 일상을 나누는 시간을 챙겨 보세요.',
      };
    }
    return {
      scoreDelta: 10,
      section: {
        title: '3분류 궁합 · 태양(SUN) × 태양(SUN)',
        badge: '폭발적 시너지',
        description:
          '두 사람 모두 에너지와 스케일이 커서 함께할 때 대담한 도전과 활기가 넘칩니다. 서로의 개성과 자존심을 인정해 주면 강력한 동반자가 됩니다.',
      },
      tip: '주도권 경쟁이 생기지 않도록 역할과 영역을 분명히 나누고, 공개적으로 서로를 치켜세워 주세요.',
    };
  }

  const pair = [a, b].sort().join('-');
  if (pair === 'earth-moon') {
    return {
      scoreDelta: 8,
      section: {
        title: '3분류 궁합 · 달(MOON) × 지구(EARTH)',
        badge: '감성과 현실의 균형',
        description:
          '달의 따뜻한 배려와 지구의 단단한 현실 감각이 서로의 빈틈을 메워 줍니다. 달은 지구에게 온기를, 지구는 달에게 안정된 기준을 선물합니다.',
      },
      tip: '달은 결론을 조금 더 간결하게, 지구는 결론 앞에 따뜻한 공감 한 문장을 더해 대화하면 오해가 사라집니다.',
    };
  }
  if (pair === 'moon-sun') {
    return {
      scoreDelta: 11,
      section: {
        title: '3분류 궁합 · 달(MOON) × 태양(SUN)',
        badge: '빛과 온기의 조화',
        description:
          '태양의 추진력과 개성을 달이 섬세하게 받쳐 주고, 태양은 달에게 든든한 자신감과 방향을 제시합니다. 서로 다른 매력이 자연스럽게 끌리는 조합입니다.',
      },
      tip: '태양은 달의 세심한 배려를 당연시하지 말고 감사로 표현하며, 달은 태양의 직선적 언어를 악의로 오해하지 않는 것이 핵심입니다.',
    };
  }
  return {
    scoreDelta: 9,
    section: {
      title: '3분류 궁합 · 지구(EARTH) × 태양(SUN)',
      badge: '비전과 실행의 결합',
      description:
        '태양이 큰 그림과 영감을 던지면 지구가 현실적인 전략과 실행으로 완성하는 실력파 조합입니다. 일과 프로젝트에서 특히 높은 시너지를 냅니다.',
    },
    tip: '태양은 지구의 현실적 점검을 제동이 아닌 안전장치로 받아들이고, 지구는 태양의 가능성을 먼저 응원해 주세요.',
  };
}

function hasBatchim(word: string): boolean {
  if (!word) return false;
  const last = word.charCodeAt(word.length - 1);
  if (last < 0xac00 || last > 0xd7a3) return false;
  return (last - 0xac00) % 28 !== 0;
}

function withJosa(word: string, pair: '와/과' | '은/는' | '이/가'): string {
  const [noBatchim, batchim] = pair.split('/');
  return `${word}${hasBatchim(word) ? batchim : noBatchim}`;
}

function analyzeAnimalPair(
  a: FullCharacterProfile,
  b: FullCharacterProfile,
): { scoreDelta: number; section: CompatibilitySection; tip: string } {
  const aName = a.animal.name;
  const bName = b.animal.name;

  if (aName === bName) {
    return {
      scoreDelta: 10,
      section: {
        title: `12동물 궁합 · ${a.animal.emoji} ${aName} × ${b.animal.emoji} ${bName}`,
        badge: '거울 같은 이해',
        description:
          '같은 동물 기질을 공유해 말하지 않아도 상대의 행동 이유와 감정선을 직관적으로 이해합니다. 편안한 동질감이 크며, 서로의 장점을 가장 잘 알아봅니다.',
      },
      tip: '비슷한 약점도 함께 겹칠 수 있으니, 중요한 결정에서는 제3의 시각이나 체크리스트를 활용해 보세요.',
    };
  }

  const aBestB = a.animal.bestMatches.includes(bName);
  const bBestA = b.animal.bestMatches.includes(aName);
  const aCautionB = a.animal.cautionMatches.includes(bName);
  const bCautionA = b.animal.cautionMatches.includes(aName);

  if (aBestB || bBestA) {
    return {
      scoreDelta: 14,
      section: {
        title: `12동물 궁합 · ${a.animal.emoji} ${aName} × ${b.animal.emoji} ${bName}`,
        badge: '상호 보완 베스트',
        description:
          `${aName}의 기질과 ${bName}의 기질이 서로의 강점을 자연스럽게 끌어올리는 이상적인 조합입니다. 함께 있을 때 각자의 매력이 억눌리지 않고 편안하게 살아납니다.`,
      },
      tip: '호흡이 잘 맞는 만큼 익숙함에 안주하지 않고, 서로의 성장을 응원하는 공동 목표를 세워 보세요.',
    };
  }

  if (aCautionB || bCautionA) {
    return {
      scoreDelta: -6,
      section: {
        title: `12동물 궁합 · ${a.animal.emoji} ${aName} × ${b.animal.emoji} ${bName}`,
        badge: '속도·리듬 조율 필요',
        description:
          `${withJosa(aName, '와/과')} ${withJosa(bName, '은/는')} 세상을 바라보는 속도와 우선순위가 꽤 다릅니다. 처음에는 신선한 자극을 주지만, 방식의 차이를 "틀림"으로 받아들이면 피로가 쌓이기 쉽습니다.`,
      },
      tip: '서로의 행동 방식이 다르다는 점을 전제로 두고, 기대하는 기준과 일정을 미리 언어화해 합의하면 훌륭한 보완 관계가 됩니다.',
    };
  }

  return {
    scoreDelta: 5,
    section: {
      title: `12동물 궁합 · ${a.animal.emoji} ${aName} × ${b.animal.emoji} ${bName}`,
      badge: '무난하고 유연한 조화',
      description:
        `${withJosa(aName, '와/과')} ${withJosa(bName, '은/는')} 큰 충돌 없이 자연스럽게 호흡을 맞출 수 있는 유연한 조합입니다. 서로의 개성을 존중하면서 상황에 따라 역할을 나누기에 좋습니다.`,
    },
    tip: '서로 잘하는 영역을 명확히 맡기고, 작은 성취마다 구체적으로 칭찬해 주면 신뢰가 빠르게 깊어집니다.',
  };
}

function analyzeElementPair(
  a: FullCharacterProfile,
  b: FullCharacterProfile,
): { scoreDelta: number; section: CompatibilitySection } {
  const elA = a.nature.element;
  const elB = b.nature.element;
  const pairLabel = `${a.nature.icon} ${a.nature.name}(${elA}) × ${b.nature.icon} ${b.nature.name}(${elB})`;

  if (elA === elB) {
    const diffPolarity = a.nature.polarity !== b.nature.polarity;
    return {
      scoreDelta: diffPolarity ? 9 : 6,
      section: {
        title: `10자연물(오행) · ${pairLabel}`,
        badge: diffPolarity ? '음양 조화' : '동일 기운 공명',
        description: diffPolarity
          ? `같은 ${elA} 기운 안에서 양과 음이 균형을 이루어, 비슷한 가치관을 공유하면서도 서로의 강약을 부드럽게 보완합니다.`
          : `같은 ${elA} 기운이 만나 추진력과 공감대가 뚜렷합니다. 뜻이 모이면 큰 에너지를 내지만, 과열될 때는 잠시 숨을 고르는 여유가 필요합니다.`,
      },
    };
  }

  if (GENERATING_CYCLE[elA] === elB || GENERATING_CYCLE[elB] === elA) {
    const giver = GENERATING_CYCLE[elA] === elB ? a.nature.name : b.nature.name;
    const receiver = GENERATING_CYCLE[elA] === elB ? b.nature.name : a.nature.name;
    return {
      scoreDelta: 11,
      section: {
        title: `10자연물(오행) · ${pairLabel}`,
        badge: '상생(相生) 에너지',
        description:
          `${giver}의 기운이 ${receiver}의 에너지를 자연스럽게 북돋아 주는 상생 구조입니다. 함께할수록 의욕과 안정감이 선순환합니다.`,
      },
    };
  }

  if (OVERCOMING_CYCLE[elA] === elB || OVERCOMING_CYCLE[elB] === elA) {
    return {
      scoreDelta: -2,
      section: {
        title: `10자연물(오행) · ${pairLabel}`,
        badge: '긴장과 성장의 상극',
        description:
          '서로 다른 에너지 방향이 만나 긴장감이 생기기도 하지만, 그만큼 안주하지 않고 서로를 단련시키는 자극이 됩니다. 적당한 거리와 존중이 유지되면 큰 성장을 이룹니다.',
      },
    };
  }

  return {
    scoreDelta: 4,
    section: {
      title: `10자연물(오행) · ${pairLabel}`,
      badge: '균형 있는 흐름',
      description: '두 자연물의 기운이 과도하게 치우치지 않고 안정적으로 흐르는 조합입니다.',
    },
  };
}

export function analyzeCompatibility(
  personA: FullCharacterProfile,
  personB: FullCharacterProfile,
): CompatibilityReport {
  const groupResult = analyzeGroupPair(personA.group.id, personB.group.id);
  const animalResult = analyzeAnimalPair(personA, personB);
  const elementResult = analyzeElementPair(personA, personB);

  const rawScore = 62 + groupResult.scoreDelta + animalResult.scoreDelta + elementResult.scoreDelta;
  const score = Math.max(45, Math.min(98, rawScore));

  let grade = '성장의 인연';
  let headline = '다름을 이해할수록 깊어지는 보완형 궁합';
  if (score >= 90) {
    grade = '천생연분급 시너지';
    headline = '기질·리듬·가치관이 자연스럽게 맞물리는 최상의 호흡';
  } else if (score >= 82) {
    grade = '매우 좋은 궁합';
    headline = '서로의 강점을 편안하게 끌어올리는 신뢰의 조합';
  } else if (score >= 72) {
    grade = '조화로운 궁합';
    headline = '안정적인 균형 속에서 함께 성장하는 건강한 관계';
  }

  const summary = `${personA.personality}(${personA.group.nameKo})와 ${personB.personality}(${personB.group.nameKo})의 만남은 ${headline}입니다.`.replace(
    `${personA.group.nameKo})와`,
    `${personA.group.nameKo})과`,
  );

  return {
    score,
    grade,
    headline,
    summary,
    sections: {
      group: groupResult.section,
      animal: animalResult.section,
      element: elementResult.section,
    },
    tips: [groupResult.tip, animalResult.tip],
  };
}
