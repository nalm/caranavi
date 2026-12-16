'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  calculate,
  getDaysInMonth,
  getFullProfile,
  isValidDate,
  type FullCharacterProfile,
} from '@/lib/data';
import { analyzeCompatibility, type CompatibilityReport } from '@/lib/content/compatibility';

interface PersonInput {
  nickname: string;
  year: number;
  month: number;
  day: number;
}

interface CompatibilityResult {
  personA: { nickname: string; birthDate: string; profile: FullCharacterProfile };
  personB: { nickname: string; birthDate: string; profile: FullCharacterProfile };
  report: CompatibilityReport;
}

const YEARS = Array.from({ length: 2026 - 1900 + 1 }, (_, i) => 2026 - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

const selectStyle: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%238a8578' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 8px center',
};

function PersonForm({
  title,
  value,
  onChange,
}: {
  title: string;
  value: PersonInput;
  onChange: (next: PersonInput) => void;
}) {
  const maxDay = useMemo(() => getDaysInMonth(value.year, value.month), [value.year, value.month]);
  const days = useMemo(() => Array.from({ length: maxDay }, (_, i) => i + 1), [maxDay]);

  useEffect(() => {
    if (value.day > maxDay) {
      onChange({ ...value, day: maxDay });
    }
  }, [maxDay, onChange, value]);

  return (
    <div className="bg-[rgba(255,255,255,0.025)] border border-[#262632] rounded-xl p-5">
      <h2
        className="text-sm font-bold text-[#e8d5a0] mb-3 tracking-wide"
        style={{ fontFamily: 'var(--font-serif), serif' }}
      >
        {title}
      </h2>

      <input
        type="text"
        value={value.nickname}
        onChange={(e) => onChange({ ...value, nickname: e.target.value })}
        placeholder="이름 또는 닉네임"
        maxLength={20}
        className="w-full mb-3.5 bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-lg
          text-[#e8e4dc] text-sm px-3.5 py-2.5 outline-none placeholder-[#8a8578]
          focus:border-[#c9a84c] transition-colors"
      />

      <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-1.5">
        <select
          aria-label={`${title} 연도`}
          value={value.year}
          onChange={(e) => onChange({ ...value, year: Number(e.target.value) })}
          className="bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-lg text-[#e8e4dc] text-xs sm:text-sm px-2 py-2.5 pr-6 outline-none appearance-none cursor-pointer focus:border-[#c9a84c] whitespace-nowrap"
          style={selectStyle}
        >
          {YEARS.map((y) => (
            <option key={y} value={y} style={{ background: '#1a1a24' }}>
              {y}년
            </option>
          ))}
        </select>
        <select
          aria-label={`${title} 월`}
          value={value.month}
          onChange={(e) => onChange({ ...value, month: Number(e.target.value) })}
          className="bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-lg text-[#e8e4dc] text-xs sm:text-sm px-2 py-2.5 pr-6 outline-none appearance-none cursor-pointer focus:border-[#c9a84c] whitespace-nowrap"
          style={selectStyle}
        >
          {MONTHS.map((m) => (
            <option key={m} value={m} style={{ background: '#1a1a24' }}>
              {m}월
            </option>
          ))}
        </select>
        <select
          aria-label={`${title} 일`}
          value={value.day}
          onChange={(e) => onChange({ ...value, day: Number(e.target.value) })}
          className="bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-lg text-[#e8e4dc] text-xs sm:text-sm px-2 py-2.5 pr-6 outline-none appearance-none cursor-pointer focus:border-[#c9a84c] whitespace-nowrap"
          style={selectStyle}
        >
          {days.map((d) => (
            <option key={d} value={d} style={{ background: '#1a1a24' }}>
              {d}일
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default function CompatibilityPage() {
  const [personA, setPersonA] = useState<PersonInput>({
    nickname: '나',
    year: 1990,
    month: 5,
    day: 15,
  });
  const [personB, setPersonB] = useState<PersonInput>({
    nickname: '상대방',
    year: 1992,
    month: 9,
    day: 20,
  });
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [error, setError] = useState('');

  function handleAnalyze() {
    setError('');

    if (
      !isValidDate(personA.year, personA.month, personA.day) ||
      !isValidDate(personB.year, personB.month, personB.day)
    ) {
      setError('유효하지 않은 생년월일이 포함되어 있습니다.');
      return;
    }

    const codeA = calculate(personA.year, personA.month, personA.day);
    const codeB = calculate(personB.year, personB.month, personB.day);
    if (!codeA || !codeB) {
      setError('지원하지 않는 연도입니다. (1900~2099)');
      return;
    }

    const profileA = getFullProfile(codeA);
    const profileB = getFullProfile(codeB);
    if (!profileA || !profileB) {
      setError('캐릭터 정보를 불러오지 못했습니다.');
      return;
    }

    const report = analyzeCompatibility(profileA, profileB);
    const nameA = personA.nickname.trim() || '첫 번째 사람';
    const nameB = personB.nickname.trim() || '두 번째 사람';

    setResult({
      personA: {
        nickname: nameA,
        birthDate: `${personA.year}.${personA.month}.${personA.day}`,
        profile: profileA,
      },
      personB: {
        nickname: nameB,
        birthDate: `${personB.year}.${personB.month}.${personB.day}`,
        profile: profileB,
      },
      report,
    });

    // 관리자 전용 DB에 궁합 결과 비동기 기록 (실패해도 결과 표시는 유지)
    fetch('/api/compatibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personA: {
          nickname: nameA,
          birth_year: personA.year,
          birth_month: personA.month,
          birth_day: personA.day,
        },
        personB: {
          nickname: nameB,
          birth_year: personB.year,
          birth_month: personB.month,
          birth_day: personB.day,
        },
      }),
    }).catch(() => {});
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-[#e8e4dc] overflow-x-hidden">
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse at 20% 40%, rgba(201,168,76,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 25%, rgba(201,168,76,0.04) 0%, transparent 50%)',
        }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-5 py-10 pb-16">
        <header className="text-center mb-9">
          <p className="text-[11px] text-[#c9a84c]/80 tracking-[3px] uppercase mb-2">
            Compatibility Analysis
          </p>
          <h1
            className="font-black text-[28px] sm:text-[32px] text-[#c9a84c] tracking-[3px] mb-2"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            캐러나비 궁합 리포트
          </h1>
          <p className="text-xs sm:text-sm text-[#9e988c]">
            두 사람의 3분류 천체 · 12동물 · 10자연물 오행을 종합해 관계의 호흡을 분석합니다
          </p>
          <div className="w-[60px] h-px bg-gradient-to-r from-transparent via-[#c9a84c] to-transparent mx-auto mt-5" />
        </header>

        <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-6 mb-8">
          <div className="grid sm:grid-cols-2 gap-4">
            <PersonForm title="첫 번째 사람" value={personA} onChange={setPersonA} />
            <PersonForm title="두 번째 사람" value={personB} onChange={setPersonB} />
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            className="block w-full mt-6 py-3.5 rounded-xl font-bold text-base tracking-[3px] cursor-pointer
              bg-gradient-to-br from-[#c9a84c] to-[#a8872e] text-[#0a0a0f]
              transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(201,168,76,0.3)]"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            두 사람의 궁합 분석하기
          </button>

          {error && (
            <p className="mt-4 text-center text-sm text-[#e8a0a0] bg-[rgba(200,60,60,0.1)] border border-[rgba(200,60,60,0.3)] rounded-xl px-4 py-3">
              {error}
            </p>
          )}
        </section>

        {result && (
          <section className="space-y-5">
            {/* Score Hero */}
            <div className="bg-[#12121a] border border-[#c9a84c]/70 rounded-2xl p-6 sm:p-8 text-center">
              <div className="inline-block px-3.5 py-1 rounded-full text-xs bg-[rgba(201,168,76,0.14)] border border-[rgba(201,168,76,0.35)] text-[#e8d5a0] mb-3">
                {result.report.grade}
              </div>

              <div className="flex items-baseline justify-center gap-1.5 mb-2">
                <span
                  className="text-[60px] font-black text-[#c9a84c] leading-none"
                  style={{ fontFamily: 'var(--font-serif), serif' }}
                >
                  {result.report.score}
                </span>
                <span className="text-sm text-[#8a8578]">/ 100점</span>
              </div>

              <h2
                className="text-lg sm:text-xl font-bold text-[#e8d5a0] mb-2"
                style={{ fontFamily: 'var(--font-serif), serif' }}
              >
                {result.report.headline}
              </h2>
              <p className="text-xs sm:text-sm text-[#b8b2a6] max-w-lg mx-auto leading-relaxed">
                {result.report.summary}
              </p>

              {/* Pair Comparison Cards */}
              <div className="grid sm:grid-cols-2 gap-3 mt-6 text-left">
                {[result.personA, result.personB].map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[rgba(255,255,255,0.03)] border border-[#262632] p-4 flex items-center gap-3.5"
                  >
                    <div className="text-4xl shrink-0">{item.profile.animal.emoji}</div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#e8d5a0] truncate">
                          {item.nickname}
                        </span>
                        <span className="text-[11px] text-[#8a8578]">{item.birthDate}</span>
                      </div>
                      <div className="text-xs text-[#c9a84c] font-semibold mt-0.5 truncate">
                        #{item.profile.code} {item.profile.personality}
                      </div>
                      <div className="text-[11px] text-[#9e988c] mt-1">
                        {item.profile.group.emoji} {item.profile.group.nameKo} ·{' '}
                        {item.profile.nature.icon} {item.profile.nature.name}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3-Axis Breakdown */}
            <div className="space-y-3">
              {[
                result.report.sections.group,
                result.report.sections.animal,
                result.report.sections.element,
              ].map((sec) => (
                <div
                  key={sec.title}
                  className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h3
                      className="text-sm sm:text-base font-bold text-[#e8d5a0]"
                      style={{ fontFamily: 'var(--font-serif), serif' }}
                    >
                      {sec.title}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-[rgba(201,168,76,0.12)] text-[#c9a84c] border border-[rgba(201,168,76,0.28)]">
                      {sec.badge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#c8c3b8] leading-7">{sec.description}</p>
                </div>
              ))}
            </div>

            {/* Practical Communication Tips */}
            <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-6">
              <h3
                className="text-base font-bold text-[#c9a84c] mb-3"
                style={{ fontFamily: 'var(--font-serif), serif' }}
              >
                ✦ 서로를 배려하는 실전 소통 가이드
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#d4cfc5] leading-6 list-disc list-inside">
                {result.report.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
