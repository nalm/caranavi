import { NextRequest, NextResponse } from 'next/server';
import { calculate, getFullProfile, isValidDate } from '@/lib/data';
import { analyzeCompatibility } from '@/lib/content/compatibility';
import {
  getSupabase,
  getSupabaseAdmin,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase';

interface PersonPayload {
  nickname: string;
  birth_year: number;
  birth_month: number;
  birth_day: number;
}

function parsePerson(raw: unknown, fallbackName: string): PersonPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const rawName = typeof obj.nickname === 'string' ? obj.nickname.trim() : '';
  const nickname = (rawName || fallbackName).slice(0, 20);
  const birth_year = Number(obj.birth_year);
  const birth_month = Number(obj.birth_month);
  const birth_day = Number(obj.birth_day);

  if (!isValidDate(birth_year, birth_month, birth_day)) return null;
  return { nickname, birth_year, birth_month, birth_day };
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: '잘못된 요청 형식입니다.' }, { status: 400 });
  }

  const personA = parsePerson(body.personA, '첫 번째 사람');
  const personB = parsePerson(body.personB, '두 번째 사람');
  if (!personA || !personB) {
    return NextResponse.json(
      { error: '두 사람의 유효한 양력 생년월일을 입력해 주세요. (1900~2099)' },
      { status: 400 },
    );
  }

  const codeA = calculate(personA.birth_year, personA.birth_month, personA.birth_day);
  const codeB = calculate(personB.birth_year, personB.birth_month, personB.birth_day);
  if (!codeA || !codeB) {
    return NextResponse.json({ error: '계산할 수 없는 날짜입니다.' }, { status: 400 });
  }

  const profileA = getFullProfile(codeA);
  const profileB = getFullProfile(codeB);
  if (!profileA || !profileB) {
    return NextResponse.json({ error: '캐릭터 정보를 찾을 수 없습니다.' }, { status: 500 });
  }

  const report = analyzeCompatibility(profileA, profileB);

  if (!isSupabaseAdminConfigured() && !isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase가 설정되지 않았습니다.' }, { status: 503 });
  }

  const client = isSupabaseAdminConfigured() ? getSupabaseAdmin() : getSupabase();

  // 주의: .select()를 호출하지 않아 anon 권한은 INSERT만 허용하고 SELECT는 RLS로 완전 차단할 수 있음
  const { error } = await client.from('compatibility_readings').insert({
    person_a_nickname: personA.nickname,
    person_a_birth_year: personA.birth_year,
    person_a_birth_month: personA.birth_month,
    person_a_birth_day: personA.birth_day,
    person_a_code: profileA.code,
    person_a_animal: profileA.animal.name,
    person_a_nature: profileA.nature.name,
    person_a_personality: profileA.personality,
    person_b_nickname: personB.nickname,
    person_b_birth_year: personB.birth_year,
    person_b_birth_month: personB.birth_month,
    person_b_birth_day: personB.birth_day,
    person_b_code: profileB.code,
    person_b_animal: profileB.animal.name,
    person_b_nature: profileB.nature.name,
    person_b_personality: profileB.personality,
    score: report.score,
    grade: report.grade,
    headline: report.headline,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
