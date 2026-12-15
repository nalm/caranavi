import { NextRequest, NextResponse } from 'next/server';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { calculate, conversionTable, getAnimalFromPersonality, isValidDate } from '@/lib/data';

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: '잘못된 요청 형식입니다.' }, { status: 400 });
  }

  const nickname = typeof body.nickname === 'string' ? body.nickname.trim() : '';
  const birth_year = Number(body.birth_year);
  const birth_month = Number(body.birth_month);
  const birth_day = Number(body.birth_day);

  if (!nickname || nickname.length > 20) {
    return NextResponse.json({ error: '닉네임을 1~20자 이내로 입력해 주세요.' }, { status: 400 });
  }
  if (!isValidDate(birth_year, birth_month, birth_day)) {
    return NextResponse.json({ error: '유효한 양력 생년월일을 입력해 주세요. (1900~2099)' }, { status: 400 });
  }

  const result_code = calculate(birth_year, birth_month, birth_day);
  if (!result_code) {
    return NextResponse.json({ error: '계산할 수 없는 날짜입니다.' }, { status: 400 });
  }

  const entry = conversionTable[result_code];
  const { name: animal } = getAnimalFromPersonality(entry.personality);

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase가 설정되지 않았습니다.' }, { status: 503 });
  }

  const { data, error } = await getSupabase()
    .from('readings')
    .insert({
      nickname,
      birth_year,
      birth_month,
      birth_day,
      result_code,
      animal,
      nature: entry.nature,
      personality: entry.personality,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
