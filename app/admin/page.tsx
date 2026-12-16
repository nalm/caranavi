'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { animalEmojiMap, getFullProfile, natureIcons } from '@/lib/data';
import { analyzeCompatibility } from '@/lib/content/compatibility';
import type { CompatibilityReading, Reading } from '@/lib/supabase';

interface AdminReadingsResponse {
  total: number;
  items: Reading[];
}

interface AdminCompatibilityResponse {
  total: number;
  avgScore: number;
  items: CompatibilityReading[];
}

type AdminTab = 'readings' | 'compatibility';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const csvBody = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');
  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('readings');
  const [readingsData, setReadingsData] = useState<AdminReadingsResponse | null>(null);
  const [compatData, setCompatData] = useState<AdminCompatibilityResponse | null>(null);
  const [loadError, setLoadError] = useState('');
  const [loadingData, setLoadingData] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedReadingId, setExpandedReadingId] = useState<string | null>(null);
  const [expandedCompatId, setExpandedCompatId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    setLoadError('');
    try {
      const [readRes, compatRes] = await Promise.all([
        fetch('/api/admin/readings?limit=300', { cache: 'no-store' }),
        fetch('/api/admin/compatibility?limit=300', { cache: 'no-store' }),
      ]);

      if (readRes.status === 401 || compatRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      const [readJson, compatJson] = await Promise.all([readRes.json(), compatRes.json()]);

      const errors: string[] = [];
      if (readRes.ok) {
        setReadingsData(readJson);
      } else {
        errors.push(`개인 진단: ${readJson.error ?? '불러오기 실패'}`);
      }

      if (compatRes.ok) {
        setCompatData(compatJson);
      } else {
        errors.push(`궁합 기록: ${compatJson.error ?? '불러오기 실패'}`);
      }

      if (errors.length > 0) {
        setLoadError(errors.join(' / '));
      }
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
      loadAllData();
    }
  }, [authenticated, loadAllData]);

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
    setReadingsData(null);
    setCompatData(null);
  }

  async function handleDeleteReading(id: string) {
    if (!window.confirm('이 개인 진단 기록을 삭제하시겠습니까?')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/readings?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setReadingsData((prev) =>
          prev
            ? {
                total: Math.max(0, prev.total - 1),
                items: prev.items.filter((item) => item.id !== id),
              }
            : prev,
        );
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDeleteCompatibility(id: string) {
    if (!window.confirm('이 궁합 기록을 삭제하시겠습니까?')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/compatibility?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setCompatData((prev) => {
          if (!prev) return prev;
          const nextItems = prev.items.filter((item) => item.id !== id);
          const avgScore =
            nextItems.length > 0
              ? Math.round((nextItems.reduce((acc, r) => acc + r.score, 0) / nextItems.length) * 10) / 10
              : 0;
          return {
            total: Math.max(0, prev.total - 1),
            avgScore,
            items: nextItems,
          };
        });
      }
    } finally {
      setDeletingId(null);
    }
  }

  const filteredReadings = useMemo(() => {
    if (!readingsData) return [];
    const q = query.trim().toLowerCase();
    if (!q) return readingsData.items;
    return readingsData.items.filter((item) => {
      const hay = [
        item.nickname,
        `${item.birth_year}.${item.birth_month}.${item.birth_day}`,
        String(item.result_code),
        item.animal,
        item.nature,
        item.personality,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [readingsData, query]);

  const filteredCompat = useMemo(() => {
    if (!compatData) return [];
    const q = query.trim().toLowerCase();
    if (!q) return compatData.items;
    return compatData.items.filter((item) => {
      const hay = [
        item.person_a_nickname,
        `${item.person_a_birth_year}.${item.person_a_birth_month}.${item.person_a_birth_day}`,
        item.person_a_animal,
        item.person_a_personality,
        item.person_b_nickname,
        `${item.person_b_birth_year}.${item.person_b_birth_month}.${item.person_b_birth_day}`,
        item.person_b_animal,
        item.person_b_personality,
        item.grade,
        String(item.score),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [compatData, query]);

  function handleExportCsv() {
    const today = new Date().toISOString().slice(0, 10);
    if (activeTab === 'readings') {
      downloadCsv(
        `caranavi-readings-${today}.csv`,
        ['닉네임', '생년월일', '합산수', '동물', '자연물', '캐릭터', '조회시각'],
        filteredReadings.map((r) => [
          r.nickname,
          `${r.birth_year}-${String(r.birth_month).padStart(2, '0')}-${String(r.birth_day).padStart(2, '0')}`,
          r.result_code,
          r.animal,
          r.nature,
          r.personality,
          r.created_at,
        ]),
      );
    } else {
      downloadCsv(
        `caranavi-compatibility-${today}.csv`,
        [
          '점수',
          '등급',
          'A 닉네임',
          'A 생년월일',
          'A 캐릭터',
          'B 닉네임',
          'B 생년월일',
          'B 캐릭터',
          '조회시각',
        ],
        filteredCompat.map((r) => [
          r.score,
          r.grade,
          r.person_a_nickname,
          `${r.person_a_birth_year}-${String(r.person_a_birth_month).padStart(2, '0')}-${String(r.person_a_birth_day).padStart(2, '0')}`,
          `#${r.person_a_code} ${r.person_a_personality}`,
          r.person_b_nickname,
          `${r.person_b_birth_year}-${String(r.person_b_birth_month).padStart(2, '0')}-${String(r.person_b_birth_day).padStart(2, '0')}`,
          `#${r.person_b_code} ${r.person_b_personality}`,
          r.created_at,
        ]),
      );
    }
  }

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
            Admin Console
          </p>
          <h1
            className="font-black text-[26px] sm:text-[30px] text-[#c9a84c] tracking-[3px]"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            캐러나비 관리자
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
            {/* Summary KPIs */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-4 text-center">
                <div className="text-xs text-[#8a8578] mb-1">누적 개인 진단</div>
                <div className="text-2xl font-black text-[#c9a84c]">
                  {(readingsData?.total ?? 0).toLocaleString()}건
                </div>
              </div>
              <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-4 text-center">
                <div className="text-xs text-[#8a8578] mb-1">누적 궁합 분석</div>
                <div className="text-2xl font-black text-[#e8d5a0]">
                  {(compatData?.total ?? 0).toLocaleString()}건
                </div>
              </div>
              <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-4 text-center">
                <div className="text-xs text-[#8a8578] mb-1">최근 평균 궁합</div>
                <div className="text-2xl font-black text-[#e8e4dc]">
                  {compatData?.avgScore ?? 0}점
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('readings')}
                className={`py-3 px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === 'readings'
                    ? 'bg-[rgba(201,168,76,0.18)] text-[#e8d5a0] border border-[rgba(201,168,76,0.45)]'
                    : 'bg-[#12121a] text-[#8a8578] border border-[#242430] hover:text-[#e8e4dc]'
                }`}
              >
                🐾 개인 진단 기록 ({(readingsData?.total ?? 0).toLocaleString()})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('compatibility')}
                className={`py-3 px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === 'compatibility'
                    ? 'bg-[rgba(201,168,76,0.18)] text-[#e8d5a0] border border-[rgba(201,168,76,0.45)]'
                    : 'bg-[#12121a] text-[#8a8578] border border-[#242430] hover:text-[#e8e4dc]'
                }`}
              >
                💫 궁합 기록 ({(compatData?.total ?? 0).toLocaleString()})
              </button>
            </div>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="닉네임, 생년월일, 동물, 캐릭터 검색…"
                className="flex-1 min-w-[200px] bg-[#12121a] border border-[#2a2a35] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#e8e4dc] placeholder-[#8a8578] outline-none focus:border-[#c9a84c]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-3.5 py-2.5 rounded-xl text-xs bg-[#12121a] border border-[#2a2a35] text-[#d4cfc5] hover:border-[#c9a84c]/50 cursor-pointer"
                >
                  ⬇ CSV
                </button>
                <button
                  type="button"
                  onClick={loadAllData}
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
              <div className="bg-[rgba(200,60,60,0.08)] border border-[rgba(200,60,60,0.35)] rounded-2xl p-4 text-xs text-[#e8a0a0]">
                {loadError}
              </div>
            )}

            {/* Tab 1: Personal Readings */}
            {activeTab === 'readings' && (
              <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl overflow-hidden">
                {filteredReadings.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#8a8578]">
                    표시할 개인 진단 기록이 없습니다.
                  </div>
                ) : (
                  <ul className="divide-y divide-[#242430]">
                    {filteredReadings.map((row) => {
                      const dateStr = new Date(row.created_at).toLocaleString('ko-KR', {
                        year: '2-digit',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      });
                      const isExpanded = expandedReadingId === row.id;
                      const profile = isExpanded ? getFullProfile(row.result_code) : null;
                      return (
                        <li
                          key={row.id}
                          className="p-4 hover:bg-[rgba(255,255,255,0.015)]"
                        >
                          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-2xl shrink-0">
                                {animalEmojiMap[row.animal] ?? '✨'}
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-baseline gap-2">
                                  <span className="text-sm font-bold text-[#e8d5a0]">
                                    {row.nickname}
                                  </span>
                                  <span className="text-xs text-[#9e988c]">
                                    {row.birth_year}.{row.birth_month}.{row.birth_day}
                                  </span>
                                  <span className="text-xs text-[#c9a84c] font-semibold">
                                    #{row.result_code}
                                  </span>
                                </div>
                                <div className="text-xs text-[#b8b2a6] mt-0.5 truncate">
                                  {natureIcons[row.nature] ?? '✨'} {row.nature} · {row.personality}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 ml-auto">
                              <span className="text-[11px] text-[#8a8578] mr-1">{dateStr}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedReadingId(isExpanded ? null : row.id)
                                }
                                className="px-2.5 py-1 rounded-lg text-[11px] text-[#e8d5a0] border border-[rgba(201,168,76,0.35)] bg-[rgba(201,168,76,0.1)] hover:bg-[rgba(201,168,76,0.2)] cursor-pointer"
                              >
                                {isExpanded ? '닫기' : '결과 보기'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteReading(row.id)}
                                disabled={deletingId === row.id}
                                className="px-2.5 py-1 rounded-lg text-[11px] text-[#e8a0a0]/80 border border-[rgba(200,60,60,0.28)] hover:bg-[rgba(200,60,60,0.12)] cursor-pointer disabled:opacity-40"
                              >
                                삭제
                              </button>
                            </div>
                          </div>

                          {isExpanded && profile && (
                            <div className="mt-3.5 pt-3.5 border-t border-[#242430] space-y-3 text-xs">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-[rgba(201,168,76,0.12)] text-[#e8d5a0] border border-[rgba(201,168,76,0.28)]">
                                  {profile.group.emoji} {profile.group.nameKo} ({profile.group.nameEn})
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-[rgba(255,255,255,0.04)] text-[#b8b2a6] border border-[#2a2a35]">
                                  {profile.sexagenary.hanja}({profile.sexagenary.korean}) 일주 · {profile.animal.twelveStage}
                                </span>
                                {profile.interpretation.keywords.map((kw) => (
                                  <span key={kw} className="text-[#c9a84c]">
                                    #{kw}
                                  </span>
                                ))}
                              </div>
                              <p className="text-[#e8d5a0] font-medium">
                                “{profile.interpretation.summary}”
                              </p>
                              <p className="text-[#c8c3b8] leading-6">
                                {profile.interpretation.description}
                              </p>
                              <div className="grid sm:grid-cols-2 gap-2.5">
                                <div className="rounded-lg bg-[rgba(255,255,255,0.02)] border border-[#262632] p-3">
                                  <div className="text-[#e8a87c] font-semibold mb-1">✦ 유의할 포인트</div>
                                  <p className="text-[#b8b2a6] leading-5">{profile.interpretation.caution}</p>
                                </div>
                                <div className="rounded-lg bg-[rgba(255,255,255,0.02)] border border-[#262632] p-3">
                                  <div className="text-[#c9a84c] font-semibold mb-1">✦ 성장을 위한 조언</div>
                                  <p className="text-[#b8b2a6] leading-5">{profile.interpretation.tip}</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}

            {/* Tab 2: Compatibility Readings */}
            {activeTab === 'compatibility' && (
              <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl overflow-hidden">
                {filteredCompat.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#8a8578]">
                    표시할 궁합 기록이 없습니다.
                  </div>
                ) : (
                  <ul className="divide-y divide-[#242430]">
                    {filteredCompat.map((row) => {
                      const dateStr = new Date(row.created_at).toLocaleString('ko-KR', {
                        year: '2-digit',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      });
                      const isExpanded = expandedCompatId === row.id;
                      const profileA = isExpanded ? getFullProfile(row.person_a_code) : null;
                      const profileB = isExpanded ? getFullProfile(row.person_b_code) : null;
                      const detailReport =
                        profileA && profileB ? analyzeCompatibility(profileA, profileB) : null;

                      return (
                        <li key={row.id} className="p-4 sm:p-5 hover:bg-[rgba(255,255,255,0.015)]">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[rgba(201,168,76,0.16)] text-[#c9a84c] border border-[rgba(201,168,76,0.35)]">
                                {row.score}점
                              </span>
                              <span className="text-xs text-[#e8d5a0] font-semibold">
                                {row.grade}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-[#8a8578] mr-1">{dateStr}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedCompatId(isExpanded ? null : row.id)
                                }
                                className="px-2.5 py-1 rounded-lg text-[11px] text-[#e8d5a0] border border-[rgba(201,168,76,0.35)] bg-[rgba(201,168,76,0.1)] hover:bg-[rgba(201,168,76,0.2)] cursor-pointer"
                              >
                                {isExpanded ? '결과 닫기' : '궁합 결과 보기'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCompatibility(row.id)}
                                disabled={deletingId === row.id}
                                className="px-2.5 py-1 rounded-lg text-[11px] text-[#e8a0a0]/80 border border-[rgba(200,60,60,0.28)] hover:bg-[rgba(200,60,60,0.12)] cursor-pointer disabled:opacity-40"
                              >
                                삭제
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-[#d4cfc5] mb-3">“{row.headline}”</p>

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

                          {isExpanded && detailReport && (
                            <div className="mt-4 pt-4 border-t border-[#242430] space-y-3 text-xs">
                              <p className="text-[#c8c3b8] leading-6">{detailReport.summary}</p>

                              <div className="grid sm:grid-cols-3 gap-2.5">
                                {[
                                  detailReport.sections.group,
                                  detailReport.sections.animal,
                                  detailReport.sections.element,
                                ].map((sec) => (
                                  <div
                                    key={sec.title}
                                    className="rounded-lg bg-[rgba(255,255,255,0.02)] border border-[#262632] p-3 space-y-1.5"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                      <span className="text-[#e8d5a0] font-semibold">
                                        {sec.title.split(' · ')[0]}
                                      </span>
                                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-[rgba(201,168,76,0.12)] text-[#c9a84c]">
                                        {sec.badge}
                                      </span>
                                    </div>
                                    <p className="text-[#b8b2a6] leading-5">{sec.description}</p>
                                  </div>
                                ))}
                              </div>

                              <div className="rounded-lg bg-[rgba(201,168,76,0.05)] border border-[rgba(201,168,76,0.2)] p-3.5">
                                <div className="text-[#c9a84c] font-semibold mb-1.5">
                                  ✦ 서로를 배려하는 실전 소통 가이드
                                </div>
                                <ul className="space-y-1 text-[#d4cfc5] leading-5 list-disc list-inside">
                                  {detailReport.tips.map((tip) => (
                                    <li key={tip}>{tip}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
