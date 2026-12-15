import { NextResponse } from 'next/server';
import { fetchStatsData } from '@/lib/stats';

export async function GET() {
  const data = await fetchStatsData();
  if (!data) {
    return NextResponse.json({ error: '데이터를 불러올 수 없습니다.' }, { status: 500 });
  }
  return NextResponse.json(data);
}
