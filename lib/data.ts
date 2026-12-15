import {
  calculateCode,
  getDaysInMonth,
  getSexagenaryMeta,
  isValidDate,
  MAX_YEAR,
  MIN_YEAR,
  type AnimalName,
  type GroupId,
  type NatureName,
  type SexagenaryMeta,
} from '@/lib/calculator';
import { ANIMAL_ORDER, ANIMALS_DETAIL, type AnimalDetail } from '@/lib/content/animals';
import { CHARACTER_INTERPRETATIONS, type CharacterInterpretation } from '@/lib/content/characters';
import { GROUP_LIST, GROUPS, type GroupDetail } from '@/lib/content/groups';
import { NATURE_LIST, NATURES, type NatureDetail } from '@/lib/content/natures';

export {
  calculateCode,
  getDaysInMonth,
  getSexagenaryMeta,
  isValidDate,
  MAX_YEAR,
  MIN_YEAR,
  ANIMAL_ORDER,
  ANIMALS_DETAIL,
  CHARACTER_INTERPRETATIONS,
  GROUP_LIST,
  GROUPS,
  NATURE_LIST,
  NATURES,
};
export type {
  AnimalName,
  GroupId,
  NatureName,
  SexagenaryMeta,
  AnimalDetail,
  CharacterInterpretation,
  GroupDetail,
  NatureDetail,
};

export interface ConversionEntry {
  nature: NatureName;
  personality: string;
}

export const conversionTable: Record<number, ConversionEntry> = {
  1:  { nature: '큰 나무', personality: '장거리 달리기 선수 치타' },
  2:  { nature: '화초',    personality: '사교성 좋은 너구리' },
  3:  { nature: '태양',    personality: '침착하지 못한 원숭이' },
  4:  { nature: '등불',    personality: '행동파 코알라' },
  5:  { nature: '산',      personality: '남 돌보기 좋아하는 흑표범' },
  6:  { nature: '대지',    personality: '애정이 넘치는 호랑이' },
  7:  { nature: '금속',    personality: '전력 질주하는 치타' },
  8:  { nature: '보석',    personality: '세련된 너구리' },
  9:  { nature: '바다',    personality: '큰 뜻을 품은 원숭이' },
  10: { nature: '빗방울',  personality: '모성애가 넘치는 코알라' },
  11: { nature: '큰 나무', personality: '정직한 아기사슴' },
  12: { nature: '화초',    personality: '인기 만발 코끼리' },
  13: { nature: '태양',    personality: '긍정적인 늑대' },
  14: { nature: '등불',    personality: '협조성이 없는 양' },
  15: { nature: '산',      personality: '듬직한 원숭이' },
  16: { nature: '대지',    personality: '가장 코알라다운 코알라' },
  17: { nature: '금속',    personality: '의지가 강한 아기사슴' },
  18: { nature: '보석',    personality: '섬세한 코끼리' },
  19: { nature: '바다',    personality: '방랑자 늑대' },
  20: { nature: '빗방울',  personality: '침착한 양' },
  21: { nature: '큰 나무', personality: '차분한 페가수스' },
  22: { nature: '화초',    personality: '강인한 날개를 가진 페가수스' },
  23: { nature: '태양',    personality: '천진난만한 양' },
  24: { nature: '등불',    personality: '창의력이 뛰어난 늑대' },
  25: { nature: '산',      personality: '온화한 늑대' },
  26: { nature: '대지',    personality: '끈기 있는 양' },
  27: { nature: '금속',    personality: '파란만장 페가수스' },
  28: { nature: '보석',    personality: '우아한 페가수스' },
  29: { nature: '바다',    personality: '도전 정신이 왕성한 양' },
  30: { nature: '빗방울',  personality: '적응력이 뛰어난 늑대' },
  31: { nature: '큰 나무', personality: '리더십을 발휘하는 코끼리' },
  32: { nature: '화초',    personality: '뚝 부러지는 아기사슴' },
  33: { nature: '태양',    personality: '활발한 코알라' },
  34: { nature: '등불',    personality: '기분파 원숭이' },
  35: { nature: '산',      personality: '누가 의지하면 기쁜 양' },
  36: { nature: '대지',    personality: '호감 가는 늑대' },
  37: { nature: '금속',    personality: '목표를 향해 돌진하는 코끼리' },
  38: { nature: '보석',    personality: '화려한 아기사슴' },
  39: { nature: '바다',    personality: '희망으로 가득한 코알라' },
  40: { nature: '빗방울',  personality: '헌신적인 원숭이' },
  41: { nature: '큰 나무', personality: '대기만성 너구리' },
  42: { nature: '화초',    personality: '생활력 강한 치타' },
  43: { nature: '태양',    personality: '바쁜 호랑이' },
  44: { nature: '등불',    personality: '정열적인 흑표범' },
  45: { nature: '산',      personality: '서비스 정신 왕성한 코알라' },
  46: { nature: '대지',    personality: '수호신 원숭이' },
  47: { nature: '금속',    personality: '인간미 넘치는 너구리' },
  48: { nature: '보석',    personality: '품격 있는 치타' },
  49: { nature: '바다',    personality: '여유 있고 느긋한 호랑이' },
  50: { nature: '빗방울',  personality: '감정 기복 심한 흑표범' },
  51: { nature: '큰 나무', personality: '내 길을 가련다 사자' },
  52: { nature: '화초',    personality: '통솔력이 뛰어난 사자' },
  53: { nature: '태양',    personality: '감정이 풍부한 흑표범' },
  54: { nature: '등불',    personality: '낙천적인 호랑이' },
  55: { nature: '산',      personality: '파워풀한 호랑이' },
  56: { nature: '대지',    personality: '겸손한 흑표범' },
  57: { nature: '금속',    personality: '감정적인 사자' },
  58: { nature: '보석',    personality: '상처받기 쉬운 사자' },
  59: { nature: '바다',    personality: '속박을 싫어하는 흑표범' },
  60: { nature: '빗방울',  personality: '자비심 많은 호랑이' },
};

export const natureIcons: Record<string, string> = {
  '큰 나무': '🌳', '화초': '🌸', '태양': '☀️', '등불': '🔥',
  '산': '⛰️',    '대지': '🌍', '금속': '⚙️', '보석': '💎',
  '바다': '🌊',  '빗방울': '💧',
};

export const animalEmojiMap: Record<string, string> = {
  '페가수스': '🦄', '치타': '🐆', '코끼리': '🐘', '사자': '🦁',
  '늑대': '🐺',    '코알라': '🐨', '원숭이': '🐵', '호랑이': '🐯',
  '흑표범': '🐈‍⬛', '양': '🐑',  '아기사슴': '🦌', '너구리': '🦝',
};

export const ANIMALS = ANIMAL_ORDER.map((name) => ({
  name,
  emoji: animalEmojiMap[name],
  group: ANIMALS_DETAIL[name].group,
}));

export function calculate(year: number, month: number, day: number): number | null {
  return calculateCode(year, month, day);
}

export function getAnimalFromPersonality(personality: string): { name: AnimalName | ''; emoji: string } {
  for (const name of ANIMAL_ORDER) {
    if (personality.includes(name)) {
      return { name, emoji: animalEmojiMap[name] };
    }
  }
  return { name: '', emoji: '✨' };
}

export interface FullCharacterProfile {
  code: number;
  personality: string;
  sexagenary: SexagenaryMeta;
  nature: NatureDetail;
  animal: AnimalDetail;
  group: GroupDetail;
  interpretation: CharacterInterpretation;
}

export function getFullProfile(code: number): FullCharacterProfile | null {
  const entry = conversionTable[code];
  const sexagenary = getSexagenaryMeta(code);
  const interpretation = CHARACTER_INTERPRETATIONS[code];
  if (!entry || !sexagenary || !interpretation) return null;

  const { name: animalName } = getAnimalFromPersonality(entry.personality);
  if (!animalName) return null;

  const animal = ANIMALS_DETAIL[animalName];
  const nature = NATURES[entry.nature];
  const group = GROUPS[animal.group];

  return {
    code,
    personality: entry.personality,
    sexagenary,
    nature,
    animal,
    group,
    interpretation,
  };
}

export function getAllProfiles(): FullCharacterProfile[] {
  const list: FullCharacterProfile[] = [];
  for (let code = 1; code <= 60; code += 1) {
    const profile = getFullProfile(code);
    if (profile) list.push(profile);
  }
  return list;
}
