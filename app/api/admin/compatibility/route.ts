import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { getSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: '관리자 인증이 필요합니다.' }, { status: 401 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error: 'SUPABASE_SERVICE_ROLE_KEY 환경변수가 설정되지 않았습니다.',
        code: 'MISSING_SERVICE_ROLE_KEY',
      },
      { status: 503 },
    );
  }

  const limitParam = Number(req.nextUrl.searchParams.get('limit') ?? '200');
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(1, Math.floor(limitParam)), 1000) : 200;

  const sb = getSupabaseAdmin();
  const [rowsRes, countRes] = await Promise.all([
    sb
      .from('compatibility_readings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit),
    sb.from('compatibility_readings').select('id', { count: 'exact', head: true }),
  ]);

  if (rowsRes.error) {
    return NextResponse.json({ error: rowsRes.error.message }, { status: 500 });
  }

  const items = rowsRes.data ?? [];
  const total = countRes.count ?? items.length;
  const avgScore =
    items.length > 0
      ? Math.round((items.reduce((acc, r) => acc + r.score, 0) / items.length) * 10) / 10
      : 0;

  return NextResponse.json({
    total,
    avgScore,
    items,
  });
}

export async function DELETE(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: '관리자 인증이 필요합니다.' }, { status: 401 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: 'SUPABASE_SERVICE_ROLE_KEY 환경변수가 설정되지 않았습니다.' },
      { status: 503 },
    );
  }

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json({ error: '삭제할 기록 ID가 필요합니다.' }, { status: 400 });
  }

  const { error } = await getSupabaseAdmin().from('compatibility_readings').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
