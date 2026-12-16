'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { animalEmojiMap } from '@/lib/data';
import type { CompatibilityReading } from '@/lib/supabase';

interface AdminCompatibilityResponse {
  total: number;
  avgScore: number;
  items: CompatibilityReading[];
}

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [data, setData] = useState<AdminCompatibilityResponse | null>(null);
  const [loadError, setLoadError] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [query, setQuery] = useState('');

  const loadCompatibilityData = useCallback(async () => {
    setLoadingData(true);
    setLoadError('');
    try {
      const res = await fetch('/api/admin/compatibility?limit=200', { cache: 'no-store' });
      const json = await res.json();
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        setLoadError(json.error ?? '데이터를 불러오지 못했습니다.');
        return;
      }
      setData(json);
    } catch {
      setLoadError('네트워크 오류가 발생했습니다.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin/auth', { cache: 'no-store' });
        const json = await res.json();
        setAuthenticated(Boolean(json.authenticated));
      } catch {
        setAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadCompatibilityData();
    }
  }, [authenticated, loadCompatibilityData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error ?? '로그인에 실패했습니다.');
        return;
      }
      setPassword('');
      setAuthenticated(true);
    } catch {
      setAuthError('로그인 요청 중 오류가 발생했습니다.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
    setData(null);
  }

  const filteredItems = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    if (!q) return data.items;
    return data.items.filter((item) => {
      const hay = [
        item.person_a_nickname,
        item.person_a_animal,
        item.person_a_personality,
        item.person_b_nickname,
        item.person_b_animal,
        item.person_b_personality,
        item.grade,
        String(item.score),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [data, query]);

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-[#e8e4dc] overflow-x-hidden">
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse at 20% 40%, rgba(201,168,76,0.05) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(201,168,76,0.04) 0%, transparent 50%)',
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto px-5 py-10 pb-16">
        <header className="text-center mb-8">
          <p className="text-[11px] text-[#c9a84c]/80 tracking-[3px] uppercase mb-2">
            Admin Only
          </p>
          <h1
            className="font-black text-[26px] sm:text-[30px] text-[#c9a84c] tracking-[3px]"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            궁합 기록 관리자
          </h1>
          <div className="w-[60px] h-px bg-gradient-to-r from-transparent via-[#c9a84c] to-transparent mx-auto mt-4" />
        </header>

        {!authChecked ? (
          <div className="text-center text-sm text-[#8a8578] py-16">인증 상태 확인 중…</div>
        ) : !authenticated ? (
          <form
            onSubmit={handleLogin}
            className="max-w-sm mx-auto bg-[#12121a] border border-[#2a2a35] rounded-2xl p-7 space-y-4"
          >
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm text-[#e8d5a0] mb-2"
                style={{ fontFamily: 'var(--font-serif), serif' }}
              >
                관리자 비밀번호
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="ADMIN_PASSWORD 입력"
                autoComplete="current-password"
                className="w-full bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-xl px-4 py-3 text-sm text-[#e8e4dc] placeholder-[#8a8578] outline-none focus:border-[#c9a84c]"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn || !password}
              className="w-full py-3 rounded-xl font-bold text-sm tracking-[2px] cursor-pointer
                bg-gradient-to-br from-[#c9a84c] to-[#a8872e] text-[#0a0a0f]
                disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ fontFamily: 'var(--font-serif), serif' }}
            >
              {loggingIn ? '확인 중…' : '로그인'}
            </button>

            {authError && (
              <p className="text-xs text-center text-[#e8a0a0] bg-[rgba(200,60,60,0.1)] border border-[rgba(200,60,60,0.3)] rounded-lg px-3 py-2.5">
                {authError}
              </p>
            )}
          </form>
        ) : (
          <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="닉네임, 동물, 캐릭터, 점수 검색…"
                className="flex-1 min-w-[200px] bg-[#12121a] border border-[#2a2a35] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#e8e4dc] placeholder-[#8a8578] outline-none focus:border-[#c9a84c]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadCompatibilityData}
                  disabled={loadingData}
                  className="px-3.5 py-2.5 rounded-xl text-xs bg-[rgba(201,168,76,0.14)] border border-[rgba(201,168,76,0.35)] text-[#e8d5a0] hover:bg-[rgba(201,168,76,0.22)] cursor-pointer disabled:opacity-50"
                >
                  {loadingData ? '새로고침 중…' : '↻ 새로고침'}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-2.5 rounded-xl text-xs bg-[#12121a] border border-[#2a2a35] text-[#9e988c] hover:text-[#e8e4dc] cursor-pointer"
                >
                  로그아웃
                </button>
              </div>
            </div>

            {loadError && (
              <div className="bg-[rgba(200,60,60,0.08)] border border-[rgba(200,60,60,0.35)] rounded-2xl p-5 text-xs sm:text-sm text-[#e8a0a0] space-y-2">
                <p className="font-semibold">{loadError}</p>
                <p className="text-[#c8b2b2] leading-relaxed">
                  Supabase SQL Editor에서 <code>supabase/compatibility_readings.sql</code>을 실행하고,
                  Vercel 환경변수에 <code>SUPABASE_SERVICE_ROLE_KEY</code>를 등록해 주세요.
                </p>
              </div>
            )}

            {data && (
              <>
                {/* Summary KPIs */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-4 text-center">
                    <div className="text-xs text-[#8a8578] mb-1">누적 궁합 분석</div>
                    <div className="text-2xl font-black text-[#c9a84c]">
                      {data.total.toLocaleString()}건
                    </div>
                  </div>
                  <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-4 text-center">
                    <div className="text-xs text-[#8a8578] mb-1">최근 평균 점수</div>
                    <div className="text-2xl font-black text-[#e8d5a0]">{data.avgScore}점</div>
                  </div>
                  <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-4 text-center">
                    <div className="text-xs text-[#8a8578] mb-1">표시 중</div>
                    <div className="text-2xl font-black text-[#e8e4dc]">
                      {filteredItems.length}건
                    </div>
                  </div>
                </div>

                {/* Records List */}
                <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl overflow-hidden">
                  {filteredItems.length === 0 ? (
                    <div className="p-10 text-center text-sm text-[#8a8578]">
                      저장된 궁합 기록이 없습니다.
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#242430]">
                      {filteredItems.map((row) => {
                        const dateStr = new Date(row.created_at).toLocaleString('ko-KR', {
                          year: '2-digit',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                        return (
                          <li key={row.id} className="p-4 sm:p-5 hover:bg-[rgba(255,255,255,0.015)]">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[rgba(201,168,76,0.16)] text-[#c9a84c] border border-[rgba(201,168,76,0.35)]">
                                  {row.score}점
                                </span>
                                <span className="text-xs text-[#e8d5a0] font-medium">
                                  {row.grade}
                                </span>
                              </div>
                              <span className="text-[11px] text-[#8a8578]">{dateStr}</span>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                              <div className="rounded-lg bg-[rgba(255,255,255,0.025)] border border-[#262632] p-3">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <span className="font-bold text-[#e8d5a0]">
                                    {animalEmojiMap[row.person_a_animal] ?? '✨'} {row.person_a_nickname}
                                  </span>
                                  <span className="text-[11px] text-[#8a8578]">
                                    {row.person_a_birth_year}.{row.person_a_birth_month}.{row.person_a_birth_day}
                                  </span>
                                </div>
                                <div className="text-[#b8b2a6]">
                                  #{row.person_a_code} {row.person_a_personality} ({row.person_a_nature})
                                </div>
                              </div>

                              <div className="rounded-lg bg-[rgba(255,255,255,0.025)] border border-[#262632] p-3">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <span className="font-bold text-[#e8d5a0]">
                                    {animalEmojiMap[row.person_b_animal] ?? '✨'} {row.person_b_nickname}
                                  </span>
                                  <span className="text-[11px] text-[#8a8578]">
                                    {row.person_b_birth_year}.{row.person_b_birth_month}.{row.person_b_birth_day}
                                  </span>
                                </div>
                                <div className="text-[#b8b2a6]">
                                  #{row.person_b_code} {row.person_b_personality} ({row.person_b_nature})
                                </div>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
