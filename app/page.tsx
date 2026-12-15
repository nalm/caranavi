'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CharacterReportCard } from '@/components/CharacterReportCard';
import { CharanaviIntroAccordion } from '@/components/CharanaviIntroAccordion';
import {
  ANIMALS,
  calculate,
  getDaysInMonth,
  getFullProfile,
  isValidDate,
  type FullCharacterProfile,
} from '@/lib/data';

interface DiagnosisResult {
  profile: FullCharacterProfile;
  nickname: string;
  birthDate?: { year: number; month: number; day: number };
}

const SELECT_YEARS = Array.from({ length: 2026 - 1900 + 1 }, (_, i) => 2026 - i);
const SELECT_MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

const selectStyle: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%238a8578' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 10px center',
};

function HomeContent() {
  const searchParams = useSearchParams();

  const [year, setYear] = useState(1990);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [nickname, setNickname] = useState('');
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const maxDay = useMemo(() => getDaysInMonth(year, month), [year, month]);
  const days = useMemo(() => Array.from({ length: maxDay }, (_, i) => i + 1), [maxDay]);

  // 월/연도 변경 시 일자 자동 보정 (예: 3월 31일 -> 2월 선택 시 28/29일로 보정)
  useEffect(() => {
    if (day > maxDay) {
      setDay(maxDay);
    }
  }, [day, maxDay]);

  // 공유 링크 (?code=5&name=...)로 진입 시 해당 캐릭터 리포트 즉시 표시
  useEffect(() => {
    const codeParam = searchParams.get('code');
    if (!codeParam) return;
    const parsedCode = Number(codeParam);
    const profile = getFullProfile(parsedCode);
    if (!profile) return;

    const sharedName = searchParams.get('name')?.trim() ?? '';
    setResult({
      profile,
      nickname: sharedName,
    });
    setSaved(false);
  }, [searchParams]);

  async function handleCalculate() {
    setError('');
    setSaved(false);

    const trimmedName = nickname.trim();
    if (!trimmedName) {
      setError('닉네임을 입력해 주세요.');
      return;
    }
    if (!isValidDate(year, month, day)) {
      setError('유효하지 않은 생년월일입니다. 날짜를 다시 확인해 주세요.');
      return;
    }

    const code = calculate(year, month, day);
    if (!code) {
      setError('지원하지 않는 연도입니다. (1900~2099)');
      return;
    }

    const profile = getFullProfile(code);
    if (!profile) {
      setError('결과를 찾을 수 없습니다.');
      return;
    }

    // 결과 시점의 생년월일과 닉네임을 스냅샷으로 저장 (이후 입력 변경과 분리)
    setResult({
      profile,
      nickname: trimmedName,
      birthDate: { year, month, day },
    });

    setLoading(true);
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: trimmedName,
          birth_year: year,
          birth_month: month,
          birth_day: day,
        }),
      });
      if (res.ok) {
        setSaved(true);
      }
    } catch {
      // 저장 실패해도 리포트는 정상 표시
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-[#e8e4dc] overflow-x-hidden">
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse at 20% 50%, rgba(201,168,76,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(201,168,76,0.04) 0%, transparent 50%), radial-gradient(ellipse at 50% 80%, rgba(100,80,40,0.05) 0%, transparent 50%)',
        }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-5 py-10 pb-16">
        {/* Header */}
        <header className="text-center mb-10">
          <div className="flex justify-center gap-1.5 flex-wrap max-w-[440px] mx-auto mb-5">
            {ANIMALS.map((a) => (
              <Link
                key={a.name}
                href={`/guide#animal-${encodeURIComponent(a.name)}`}
                className="relative group flex flex-col items-center"
                title={`${a.name} 해설 보기`}
              >
                <div
                  className="w-[48px] h-[48px] sm:w-[52px] sm:h-[52px] flex items-center justify-center text-[26px] sm:text-[28px] rounded-full
                    bg-[rgba(201,168,76,0.06)] border border-[rgba(201,168,76,0.12)]
                    transition-all duration-300
                    hover:scale-115 hover:bg-[rgba(201,168,76,0.16)] hover:border-[#c9a84c]"
                >
                  {a.emoji}
                </div>
                <span className="hidden group-hover:block absolute -bottom-5 text-[10px] text-[#e8d5a0] whitespace-nowrap">
                  {a.name}
                </span>
              </Link>
            ))}
          </div>

          <p className="text-[11px] text-[#c9a84c]/80 tracking-[3px] uppercase mb-2">
            60 Sexagenary · Character Navigation
          </p>
          <h1
            className="font-black text-[30px] sm:text-[34px] text-[#c9a84c] tracking-[4px] mb-2"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            나의 캐러나비는?
          </h1>
          <p className="text-xs sm:text-sm text-[#9e988c]">
            양력 생년월일로 풀어내는 60가지 동물 캐릭터와 개성심리 리포트
          </p>
          <div className="w-[60px] h-px bg-gradient-to-r from-transparent via-[#c9a84c] to-transparent mx-auto mt-6" />
        </header>

        {/* Input Form */}
        <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl px-6 sm:px-7 py-8 mb-8">
          <div className="mb-6">
            <label
              htmlFor="nickname-input"
              className="block text-center text-[#e8d5a0] text-base mb-3 tracking-wide"
              style={{ fontFamily: 'var(--font-serif), serif' }}
            >
              닉네임
            </label>
            <input
              id="nickname-input"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCalculate()}
              placeholder="닉네임을 입력하세요"
              maxLength={20}
              className="w-full bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-xl
                text-[#e8e4dc] text-center text-lg px-4 py-3 outline-none
                placeholder-[#8a8578] focus:border-[#c9a84c]
                transition-all duration-300"
            />
          </div>

          <label
            className="block text-center text-[#e8d5a0] text-base mb-4 tracking-wide"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            생년월일을 선택하세요 <span className="text-xs text-[#8a8578]">(양력)</span>
          </label>
          <div className="flex gap-2.5 justify-center items-center flex-wrap">
            {(
              [
                { label: '연도', value: year, options: SELECT_YEARS, unit: '년', onChange: setYear },
                { label: '월', value: month, options: SELECT_MONTHS, unit: '월', onChange: setMonth },
                { label: '일', value: day, options: days, unit: '일', onChange: setDay },
              ] as const
            ).map(({ label, value, options, unit, onChange }) => (
              <div key={label} className="flex items-center gap-1">
                <select
                  aria-label={label}
                  value={value}
                  onChange={(e) => onChange(Number(e.target.value))}
                  className="bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-xl
                    text-[#e8e4dc] text-lg px-3.5 py-3 outline-none cursor-pointer appearance-none
                    focus:border-[#c9a84c] transition-all duration-300 pr-7"
                  style={selectStyle}
                >
                  {options.map((v) => (
                    <option key={v} value={v} style={{ background: '#1a1a24' }}>
                      {v}
                    </option>
                  ))}
                </select>
                <span className="text-[#8a8578] text-sm ml-0.5">{unit}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCalculate}
            disabled={loading}
            className="block w-full mt-7 py-4 rounded-xl font-bold text-lg tracking-[3px] cursor-pointer
              bg-gradient-to-br from-[#c9a84c] to-[#a8872e] text-[#0a0a0f]
              transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(201,168,76,0.3)]
              active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            {loading ? '리포트 생성 중…' : '내 캐러나비 확인하기'}
          </button>

          {error && (
            <p className="mt-4 text-center text-sm text-[#e8a0a0] bg-[rgba(200,60,60,0.1)] border border-[rgba(200,60,60,0.3)] rounded-xl px-4 py-3.5">
              {error}
            </p>
          )}
        </section>

        {/* Full Character Report */}
        {result && (
          <CharacterReportCard
            profile={result.profile}
            nickname={result.nickname}
            birthDate={result.birthDate}
            saved={saved}
            showShare
          />
        )}

        {/* Collapsible Intro & Calculation Guide */}
        <CharanaviIntroAccordion />

        {/* Footer */}
        <footer className="text-center mt-12 text-[#8a8578] text-xs leading-loose tracking-wide">
          <div className="flex items-center justify-center gap-4 mb-2">
            <Link href="/compatibility" className="text-[#c9a84c] hover:underline">
              💫 궁합 보기
            </Link>
            <span>·</span>
            <Link href="/guide" className="text-[#c9a84c] hover:underline">
              📖 60캐릭터 도감
            </Link>
            <span>·</span>
            <Link href="/stats" className="text-[#c9a84c] hover:underline">
              📊 전체 통계
            </Link>
          </div>
          <a
            href="https://www.joongang.co.kr/article/21165695"
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-[rgba(138,133,120,0.3)] hover:text-[#e8d5a0] hover:border-[#e8d5a0] transition-colors"
          >
            참고: joongang.co.kr
          </a>
          <br />
          <span className="italic text-[rgba(138,133,120,0.6)] tracking-[1.5px]">vibed by nalm</span>
        </footer>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#0a0a0f] text-[#8a8578] flex items-center justify-center text-sm">
          불러오는 중…
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
