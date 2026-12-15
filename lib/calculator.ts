export type GroupId = 'moon' | 'earth' | 'sun';

export type FiveElement = '목' | '화' | '토' | '금' | '수';

export type AnimalName =
  | '페가수스'
  | '치타'
  | '코끼리'
  | '사자'
  | '늑대'
  | '코알라'
  | '원숭이'
  | '호랑이'
  | '흑표범'
  | '양'
  | '아기사슴'
  | '너구리';

export type NatureName =
  | '큰 나무'
  | '화초'
  | '태양'
  | '등불'
  | '산'
  | '대지'
  | '금속'
  | '보석'
  | '바다'
  | '빗방울';

export const MIN_YEAR = 1900;
export const MAX_YEAR = 2099;

const HEAVENLY_STEMS: ReadonlyArray<{ hanja: string; kr: string; nature: NatureName; element: FiveElement; polarity: '양' | '음' }> = [
  { hanja: '甲', kr: '갑', nature: '큰 나무', element: '목', polarity: '양' },
  { hanja: '乙', kr: '을', nature: '화초', element: '목', polarity: '음' },
  { hanja: '丙', kr: '병', nature: '태양', element: '화', polarity: '양' },
  { hanja: '丁', kr: '정', nature: '등불', element: '화', polarity: '음' },
  { hanja: '戊', kr: '무', nature: '산', element: '토', polarity: '양' },
  { hanja: '己', kr: '기', nature: '대지', element: '토', polarity: '음' },
  { hanja: '庚', kr: '경', nature: '금속', element: '금', polarity: '양' },
  { hanja: '辛', kr: '신', nature: '보석', element: '금', polarity: '음' },
  { hanja: '壬', kr: '임', nature: '바다', element: '수', polarity: '양' },
  { hanja: '癸', kr: '계', nature: '빗방울', element: '수', polarity: '음' },
];

const EARTHLY_BRANCHES: ReadonlyArray<{ hanja: string; kr: string }> = [
  { hanja: '子', kr: '자' },
  { hanja: '丑', kr: '축' },
  { hanja: '寅', kr: '인' },
  { hanja: '卯', kr: '묘' },
  { hanja: '辰', kr: '진' },
  { hanja: '巳', kr: '사' },
  { hanja: '午', kr: '오' },
  { hanja: '未', kr: '미' },
  { hanja: '申', kr: '신' },
  { hanja: '酉', kr: '유' },
  { hanja: '戌', kr: '술' },
  { hanja: '亥', kr: '해' },
];

export interface SexagenaryMeta {
  code: number;
  hanja: string;
  korean: string;
  stemHanja: string;
  branchHanja: string;
  nature: NatureName;
  element: FiveElement;
  polarity: '양' | '음';
}

export function getDaysInMonth(year: number, month: number): number {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return 31;
  }
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function isValidDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (year < MIN_YEAR || year > MAX_YEAR) return false;
  if (month < 1 || month > 12) return false;
  const maxDay = getDaysInMonth(year, month);
  return day >= 1 && day <= maxDay;
}

/**
 * 1930-01-01 = 48번(辛亥, 신해) 기준 60갑자 일진 계산.
 * 양력 생년월일(1900~2099)을 1~60 사이의 합산수(캐릭터 번호)로 변환합니다.
 */
const BASE_UTC_MS = Date.UTC(1930, 0, 1);
const BASE_OFFSET = 47; // 1930-01-01 -> (47 + 0) % 60 + 1 = 48
const MS_PER_DAY = 86_400_000;

export function calculateCode(year: number, month: number, day: number): number | null {
  if (!isValidDate(year, month, day)) return null;
  const targetUtcMs = Date.UTC(year, month - 1, day);
  const diffDays = Math.round((targetUtcMs - BASE_UTC_MS) / MS_PER_DAY);
  return (((BASE_OFFSET + diffDays) % 60) + 60) % 60 + 1;
}

export function getSexagenaryMeta(code: number): SexagenaryMeta | null {
  if (!Number.isInteger(code) || code < 1 || code > 60) return null;
  const stem = HEAVENLY_STEMS[(code - 1) % 10];
  const branch = EARTHLY_BRANCHES[(code - 1) % 12];
  return {
    code,
    hanja: `${stem.hanja}${branch.hanja}`,
    korean: `${stem.kr}${branch.kr}`,
    stemHanja: stem.hanja,
    branchHanja: branch.hanja,
    nature: stem.nature,
    element: stem.element,
    polarity: stem.polarity,
  };
}
