import type { FiveElement } from '@/lib/calculator';
import {
  ANIMAL_ORDER,
  ANIMALS_DETAIL,
  conversionTable,
  GROUPS,
  NATURE_LIST,
  NATURES,
  type AnimalName,
  type GroupId,
  type NatureName,
} from '@/lib/data';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

export type RarityTag = 'missing' | 'hot' | 'rare' | 'normal';

export interface AnimalRank {
  animal: AnimalName;
  emoji: string;
  group: GroupId;
  count: number;
  percent: number;
  expectedPercent: number;
  typeSlots: number; // 4 or 6
  rarity: RarityTag;
}

export interface GroupRank {
  id: GroupId;
  nameKo: string;
  nameEn: string;
  emoji: string;
  tagline: string;
  count: number;
  percent: number;
}

export interface NatureRank {
  name: NatureName;
  icon: string;
  stemHanja: string;
  element: FiveElement;
  polarity: '양' | '음';
  count: number;
  percent: number;
}

export interface ElementRank {
  element: FiveElement;
  icon: string;
  label: string;
  count: number;
  percent: number;
}

export interface PolarityStats {
  yangCount: number;
  yinCount: number;
  yangPercent: number;
  yinPercent: number;
}

export interface CharacterRank {
  code: number;
  personality: string;
  animal: AnimalName;
  emoji: string;
  nature: NatureName;
  natureIcon: string;
  count: number;
  percent: number;
}

export interface BucketStat {
  key: string;
  label: string;
  emoji: string;
  count: number;
  percent: number;
}

export interface StatsData {
  configured: boolean;
  total: number;
  discoveredAnimals: number;
  missingAnimals: AnimalName[];
  discoveredCharacters: number;
  collectionPercent: number;
  insightLine: string;
  groupDistribution: GroupRank[];
  animalRanking: AnimalRank[];
  natureRanking: NatureRank[];
  elementDistribution: ElementRank[];
  polarity: PolarityStats;
  characterCounts: Record<number, number>;
  topCharacters: CharacterRank[];
  rareCharacters: CharacterRank[];
  totalRareCount: number;
  decadeDistribution: BucketStat[];
  seasonDistribution: BucketStat[];
}

const ELEMENT_META: Record<FiveElement, { icon: string; label: string }> = {
  목: { icon: '🌳', label: '목(木) · 성장' },
  화: { icon: '🔥', label: '화(火) · 열정' },
  토: { icon: '⛰️', label: '토(土) · 안정' },
  금: { icon: '⚙️', label: '금(金) · 결단' },
  수: { icon: '🌊', label: '수(水) · 지혜' },
};

const ANIMAL_SLOTS: Record<AnimalName, number> = (() => {
  const counts = {} as Record<AnimalName, number>;
  for (const name of ANIMAL_ORDER) counts[name] = 0;
  for (let code = 1; code <= 60; code += 1) {
    const entry = conversionTable[code];
    for (const name of ANIMAL_ORDER) {
      if (entry.personality.includes(name)) {
        counts[name] += 1;
        break;
      }
    }
  }
  return counts;
})();

function buildEmptyStats(configured: boolean): StatsData {
  return {
    configured,
    total: 0,
    discoveredAnimals: 0,
    missingAnimals: [...ANIMAL_ORDER],
    discoveredCharacters: 0,
    collectionPercent: 0,
    insightLine: '아직 첫 번째 캐러나비 주인공을 기다리고 있어요.',
    groupDistribution: (['moon', 'earth', 'sun'] as GroupId[]).map((id) => ({
      id,
      nameKo: GROUPS[id].nameKo,
      nameEn: GROUPS[id].nameEn,
      emoji: GROUPS[id].emoji,
      tagline: GROUPS[id].tagline,
      count: 0,
      percent: 0,
    })),
    animalRanking: ANIMAL_ORDER.map((animal) => ({
      animal,
      emoji: ANIMALS_DETAIL[animal].emoji,
      group: ANIMALS_DETAIL[animal].group,
      count: 0,
      percent: 0,
      expectedPercent: Math.round((ANIMAL_SLOTS[animal] / 60) * 1000) / 10,
      typeSlots: ANIMAL_SLOTS[animal],
      rarity: 'missing',
    })),
    natureRanking: NATURE_LIST.map((n) => ({
      name: n.name,
      icon: n.icon,
      stemHanja: n.stemHanja,
      element: n.element,
      polarity: n.polarity,
      count: 0,
      percent: 0,
    })),
    elementDistribution: (['목', '화', '토', '금', '수'] as FiveElement[]).map((el) => ({
      element: el,
      icon: ELEMENT_META[el].icon,
      label: ELEMENT_META[el].label,
      count: 0,
      percent: 0,
    })),
    polarity: { yangCount: 0, yinCount: 0, yangPercent: 50, yinPercent: 50 },
    characterCounts: {},
    topCharacters: [],
    rareCharacters: [],
    totalRareCount: 0,
    decadeDistribution: [],
    seasonDistribution: [],
  };
}

export async function fetchStatsData(): Promise<StatsData | null> {
  if (!isSupabaseConfigured()) {
    return buildEmptyStats(false);
  }

  try {
    const sb = getSupabase();
    // 개인 식별 정보(nickname 등)를 조회하지 않고 순수 통계 컬럼만 가져옵니다.
    const { data: rows, error } = await sb
      .from('readings')
      .select('result_code, animal, nature, birth_year, birth_month');

    if (error || !rows) {
      return null;
    }

    const total = rows.length;
    if (total === 0) {
      return buildEmptyStats(true);
    }

    const animalCount = {} as Record<AnimalName, number>;
    for (const name of ANIMAL_ORDER) animalCount[name] = 0;

    const groupCount: Record<GroupId, number> = { moon: 0, earth: 0, sun: 0 };

    const natureCount = {} as Record<NatureName, number>;
    for (const n of NATURE_LIST) natureCount[n.name] = 0;

    const elementCount: Record<FiveElement, number> = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    let yangCount = 0;
    let yinCount = 0;

    const characterCounts: Record<number, number> = {};
    for (let code = 1; code <= 60; code += 1) characterCounts[code] = 0;

    const decadeCounts: Record<string, number> = {
      '~1970s': 0,
      '1980s': 0,
      '1990s': 0,
      '2000s+': 0,
    };

    const seasonCounts: Record<string, number> = {
      spring: 0,
      summer: 0,
      autumn: 0,
      winter: 0,
    };

    for (const row of rows) {
      const aName = row.animal as AnimalName;
      if (ANIMALS_DETAIL[aName]) {
        animalCount[aName] += 1;
        groupCount[ANIMALS_DETAIL[aName].group] += 1;
      }

      const nName = row.nature as NatureName;
      if (NATURES[nName]) {
        natureCount[nName] += 1;
        elementCount[NATURES[nName].element] += 1;
        if (NATURES[nName].polarity === '양') yangCount += 1;
        else yinCount += 1;
      }

      if (row.result_code >= 1 && row.result_code <= 60) {
        characterCounts[row.result_code] = (characterCounts[row.result_code] ?? 0) + 1;
      }

      if (typeof row.birth_year === 'number') {
        if (row.birth_year < 1980) decadeCounts['~1970s'] += 1;
        else if (row.birth_year < 1990) decadeCounts['1980s'] += 1;
        else if (row.birth_year < 2000) decadeCounts['1990s'] += 1;
        else decadeCounts['2000s+'] += 1;
      }

      if (typeof row.birth_month === 'number') {
        if (row.birth_month >= 3 && row.birth_month <= 5) seasonCounts.spring += 1;
        else if (row.birth_month >= 6 && row.birth_month <= 8) seasonCounts.summer += 1;
        else if (row.birth_month >= 9 && row.birth_month <= 11) seasonCounts.autumn += 1;
        else seasonCounts.winter += 1;
      }
    }

    const groupTotal = Math.max(1, groupCount.moon + groupCount.earth + groupCount.sun);
    const groupDistribution: GroupRank[] = (['moon', 'earth', 'sun'] as GroupId[]).map((id) => ({
      id,
      nameKo: GROUPS[id].nameKo,
      nameEn: GROUPS[id].nameEn,
      emoji: GROUPS[id].emoji,
      tagline: GROUPS[id].tagline,
      count: groupCount[id],
      percent: Math.round((groupCount[id] / groupTotal) * 100),
    }));

    const animalRanking: AnimalRank[] = ANIMAL_ORDER.map((animal) => {
      const count = animalCount[animal];
      const percent = Math.round((count / total) * 1000) / 10;
      const expectedPercent = Math.round((ANIMAL_SLOTS[animal] / 60) * 1000) / 10;
      let rarity: RarityTag = 'normal';
      if (count === 0) rarity = 'missing';
      else if (percent >= expectedPercent * 1.35 && count >= 2) rarity = 'hot';
      else if (percent <= expectedPercent * 0.65 || count === 1) rarity = 'rare';

      return {
        animal,
        emoji: ANIMALS_DETAIL[animal].emoji,
        group: ANIMALS_DETAIL[animal].group,
        count,
        percent,
        expectedPercent,
        typeSlots: ANIMAL_SLOTS[animal],
        rarity,
      };
    }).sort((a, b) => b.count - a.count);

    const discoveredAnimals = animalRanking.filter((a) => a.count > 0).length;
    const missingAnimals = animalRanking.filter((a) => a.count === 0).map((a) => a.animal);

    const natureRanking: NatureRank[] = NATURE_LIST.map((n) => ({
      name: n.name,
      icon: n.icon,
      stemHanja: n.stemHanja,
      element: n.element,
      polarity: n.polarity,
      count: natureCount[n.name],
      percent: Math.round((natureCount[n.name] / total) * 1000) / 10,
    })).sort((a, b) => b.count - a.count);

    const elementDistribution: ElementRank[] = (['목', '화', '토', '금', '수'] as FiveElement[]).map(
      (el) => ({
        element: el,
        icon: ELEMENT_META[el].icon,
        label: ELEMENT_META[el].label,
        count: elementCount[el],
        percent: Math.round((elementCount[el] / total) * 100),
      }),
    );

    const polarityTotal = Math.max(1, yangCount + yinCount);
    const yangPercent = Math.round((yangCount / polarityTotal) * 100);
    const polarity: PolarityStats = {
      yangCount,
      yinCount,
      yangPercent,
      yinPercent: 100 - yangPercent,
    };

    const allCharRanks: CharacterRank[] = [];
    for (let code = 1; code <= 60; code += 1) {
      const count = characterCounts[code] ?? 0;
      if (count <= 0) continue;
      const entry = conversionTable[code];
      const matchedAnimal = ANIMAL_ORDER.find((a) => entry.personality.includes(a)) ?? '페가수스';
      allCharRanks.push({
        code,
        personality: entry.personality,
        animal: matchedAnimal,
        emoji: ANIMALS_DETAIL[matchedAnimal].emoji,
        nature: entry.nature,
        natureIcon: NATURES[entry.nature].icon,
        count,
        percent: Math.round((count / total) * 1000) / 10,
      });
    }

    const discoveredCharacters = allCharRanks.length;
    const collectionPercent = Math.round((discoveredCharacters / 60) * 100);

    const topCharacters = [...allCharRanks]
      .sort((a, b) => b.count - a.count || a.code - b.code)
      .slice(0, 5);

    const allRare = allCharRanks.filter((c) => c.count === 1);
    const rareCharacters = allRare.slice(0, 6);

    const decadeDistribution: BucketStat[] = [
      { key: '~1970s', label: '1970년대 이전', emoji: '🕰️' },
      { key: '1980s', label: '1980년대', emoji: '📼' },
      { key: '1990s', label: '1990년대', emoji: '💿' },
      { key: '2000s+', label: '2000년대 이후', emoji: '⚡' },
    ].map((item) => ({
      ...item,
      count: decadeCounts[item.key],
      percent: Math.round((decadeCounts[item.key] / total) * 100),
    }));

    const seasonDistribution: BucketStat[] = [
      { key: 'spring', label: '봄 (3~5월)', emoji: '🌸' },
      { key: 'summer', label: '여름 (6~8월)', emoji: '☀️' },
      { key: 'autumn', label: '가을 (9~11월)', emoji: '🍁' },
      { key: 'winter', label: '겨울 (12~2월)', emoji: '❄️' },
    ].map((item) => ({
      ...item,
      count: seasonCounts[item.key],
      percent: Math.round((seasonCounts[item.key] / total) * 100),
    }));

    const topGroup = [...groupDistribution].sort((a, b) => b.count - a.count)[0];
    const topAnimal = animalRanking[0];
    let insightLine = `지금 캐러나비 숲은 ${topGroup.emoji} ${topGroup.nameKo}(${topGroup.percent}%)이 가장 우세하고, ${topAnimal.emoji} ${topAnimal.animal}(${topAnimal.count}명)이 1위를 달리고 있어요.`;
    if (missingAnimals.length > 0) {
      insightLine += ` 아직 ${missingAnimals.join('·')}은(는) 숲에 나타나지 않았어요!`;
    } else {
      insightLine += ` 12동물 모두 숲에 모였고, 60캐릭터 중 ${60 - discoveredCharacters}종이 아직 미발견 상태예요.`;
    }

    return {
      configured: true,
      total,
      discoveredAnimals,
      missingAnimals,
      discoveredCharacters,
      collectionPercent,
      insightLine,
      groupDistribution,
      animalRanking,
      natureRanking,
      elementDistribution,
      polarity,
      characterCounts,
      topCharacters,
      rareCharacters,
      totalRareCount: allRare.length,
      decadeDistribution,
      seasonDistribution,
    };
  } catch {
    return null;
  }
}
