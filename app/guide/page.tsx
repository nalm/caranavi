'use client';

import { useMemo, useState } from 'react';
import { CharacterReportCard } from '@/components/CharacterReportCard';
import {
  ANIMAL_ORDER,
  ANIMALS_DETAIL,
  getAllProfiles,
  GROUP_LIST,
  NATURE_LIST,
  type AnimalName,
  type FullCharacterProfile,
  type GroupId,
  type NatureName,
} from '@/lib/data';

export default function GuidePage() {
  const allProfiles = useMemo(() => getAllProfiles(), []);

  const animalCounts = useMemo(() => {
    const counts: Partial<Record<AnimalName, number>> = {};
    for (const p of allProfiles) {
      counts[p.animal.name] = (counts[p.animal.name] ?? 0) + 1;
    }
    return counts;
  }, [allProfiles]);

  const [groupFilter, setGroupFilter] = useState<'all' | GroupId>('all');
  const [animalFilter, setAnimalFilter] = useState<'all' | AnimalName>('all');
  const [natureFilter, setNatureFilter] = useState<'all' | NatureName>('all');
  const [query, setQuery] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<FullCharacterProfile | null>(null);

  const filteredAnimals = useMemo(() => {
    if (groupFilter === 'all') return ANIMAL_ORDER;
    return ANIMAL_ORDER.filter((name) => ANIMALS_DETAIL[name].group === groupFilter);
  }, [groupFilter]);

  const filteredCharacters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProfiles.filter((p) => {
      if (animalFilter !== 'all' && p.animal.name !== animalFilter) return false;
      if (natureFilter !== 'all' && p.nature.name !== natureFilter) return false;
      if (q) {
        const hay = `${p.code} ${p.personality} ${p.animal.name} ${p.nature.name} ${p.sexagenary.hanja} ${p.sexagenary.korean} ${p.interpretation.summary} ${p.interpretation.keywords.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allProfiles, animalFilter, natureFilter, query]);

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-[#e8e4dc] overflow-x-hidden">
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse at 20% 35%, rgba(201,168,76,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(201,168,76,0.04) 0%, transparent 50%)',
        }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-5 py-10 pb-16 space-y-10">
        {/* Header */}
        <header className="text-center">
          <p className="text-[11px] text-[#c9a84c]/80 tracking-[3px] uppercase mb-2">
            Encyclopedia & Methodology
          </p>
          <h1
            className="font-black text-[28px] sm:text-[32px] text-[#c9a84c] tracking-[3px] mb-2"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            캐러나비 도감 · 원리 안내
          </h1>
          <p className="text-xs sm:text-sm text-[#9e988c]">
            3분류 천체 · 10자연물 · 12동물 · 60가지 세부 캐릭터를 한눈에 탐색하세요
          </p>
          <div className="w-[60px] h-px bg-gradient-to-r from-transparent via-[#c9a84c] to-transparent mx-auto mt-5" />
        </header>

        {/* 1. Overview & Calculation */}
        <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-6 space-y-4">
          <h2
            className="text-lg font-bold text-[#e8d5a0]"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            1. 캐러나비란 & 60갑자 계산 원리
          </h2>
          <p className="text-xs sm:text-sm text-[#c8c3b8] leading-7">
            캐러나비(Charanavi)는 동양 사주명리학의 <strong>일주(60갑자)</strong>와{' '}
            <strong>12운성</strong>을 12가지 동물과 60가지 캐릭터로 풀어낸 개성심리학 체계입니다.
            양력 생년월일은 1번(甲子)부터 60번(癸亥)까지 매일 1씩 순환하는 60일 주기에 대응하며,
            본 앱은 기준일(1930년 1월 1일 = 48번 辛亥)로부터의 경과 일수를 정확히 계산해
            1900~2099년 모든 날짜를 오차 없이 산출합니다.
          </p>
          <p className="text-xs text-[#9e988c] leading-6 bg-[rgba(255,255,255,0.02)] border border-[#242430] rounded-xl px-4 py-3">
            <span className="text-[#e8d5a0] font-semibold">✦ 왜 동물마다 세부 캐릭터가 4종 또는 6종인가요?</span>{' '}
            60갑자에서는 양(陽) 천간은 양 지지와, 음(陰) 천간은 음 지지와만 결합하고, 12운성에서 토(戊·己)는 화(丙·丁)와 같은 규칙(화토동법)을 따릅니다. 그 결과 목·금 4천간에 속한 6개 동물(페가수스·치타·코끼리·사자·아기사슴·너구리)은 각 4종, 화·토·수 6천간에 속한 6개 동물(늑대·코알라·원숭이·호랑이·흑표범·양)은 각 6종으로 나뉘어 총 60캐릭터를 이룹니다.
          </p>

          <div className="grid sm:grid-cols-3 gap-3 pt-1">
            {GROUP_LIST.map((g) => (
              <div
                key={g.id}
                className="rounded-xl bg-[rgba(255,255,255,0.025)] border border-[#262632] p-4"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xl">{g.emoji}</span>
                  <div>
                    <div className="text-sm font-bold text-[#e8d5a0]">{g.nameKo}</div>
                    <div className="text-[10px] text-[#8a8578] tracking-widest">{g.nameEn}</div>
                  </div>
                </div>
                <p className="text-xs text-[#b8b2a6] leading-relaxed mb-2">{g.tagline}</p>
                <div className="text-[11px] text-[#c9a84c]">{g.animals.join(' · ')}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. 12 Animals Encyclopedia */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              className="text-lg font-bold text-[#e8d5a0]"
              style={{ fontFamily: 'var(--font-serif), serif' }}
            >
              2. 12동물 본질 도감
            </h2>
            <div className="flex gap-1.5">
              {(
                [
                  { id: 'all', label: '전체' },
                  { id: 'moon', label: '🌙 달' },
                  { id: 'earth', label: '🌍 지구' },
                  { id: 'sun', label: '☀️ 태양' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGroupFilter(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs cursor-pointer transition-colors ${
                    groupFilter === tab.id
                      ? 'bg-[rgba(201,168,76,0.18)] text-[#e8d5a0] border border-[rgba(201,168,76,0.45)]'
                      : 'bg-[#12121a] text-[#8a8578] border border-[#242430] hover:text-[#e8e4dc]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {filteredAnimals.map((name) => {
              const a = ANIMALS_DETAIL[name];
              return (
                <article
                  key={name}
                  id={`animal-${encodeURIComponent(name)}`}
                  className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-5 scroll-mt-20"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{a.emoji}</span>
                      <div>
                        <h3
                          className="text-base font-bold text-[#e8d5a0]"
                          style={{ fontFamily: 'var(--font-serif), serif' }}
                        >
                          {a.name}
                        </h3>
                        <p className="text-[11px] text-[#8a8578]">12운성 · {a.twelveStage}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAnimalFilter(name);
                        document.getElementById('characters-section')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="text-[11px] text-[#c9a84c] hover:underline cursor-pointer"
                    >
                      세부 {animalCounts[name] ?? 0}종 보기 →
                    </button>
                  </div>

                  <p className="text-xs text-[#c9a84c]/90 font-medium mb-2">{a.tagline}</p>
                  <p className="text-xs text-[#b8b2a6] leading-6 mb-3">{a.essence}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {a.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2 py-0.5 rounded text-[11px] bg-[rgba(255,255,255,0.04)] text-[#d4cfc5]"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3. 60 Characters Explorer */}
        <section id="characters-section" className="space-y-4 scroll-mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              className="text-lg font-bold text-[#e8d5a0]"
              style={{ fontFamily: 'var(--font-serif), serif' }}
            >
              3. 60가지 세부 캐릭터 탐색기
            </h2>
            <span className="text-xs text-[#8a8578]">
              {filteredCharacters.length} / 60개 표시 · 클릭하면 전체 리포트가 열립니다
            </span>
          </div>

          <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-4 space-y-3">
            <div className="grid sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="번호, 캐릭터명, 키워드 검색…"
                className="bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-lg px-3 py-2 text-xs text-[#e8e4dc] placeholder-[#8a8578] outline-none focus:border-[#c9a84c]"
              />
              <select
                aria-label="동물 필터"
                value={animalFilter}
                onChange={(e) => setAnimalFilter(e.target.value as 'all' | AnimalName)}
                className="bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-lg px-3 py-2 text-xs text-[#e8e4dc] outline-none focus:border-[#c9a84c]"
              >
                <option value="all" style={{ background: '#1a1a24' }}>
                  전체 동물 (12종)
                </option>
                {ANIMAL_ORDER.map((name) => (
                  <option key={name} value={name} style={{ background: '#1a1a24' }}>
                    {ANIMALS_DETAIL[name].emoji} {name}
                  </option>
                ))}
              </select>
              <select
                aria-label="자연물 필터"
                value={natureFilter}
                onChange={(e) => setNatureFilter(e.target.value as 'all' | NatureName)}
                className="bg-[rgba(255,255,255,0.05)] border border-[#2a2a35] rounded-lg px-3 py-2 text-xs text-[#e8e4dc] outline-none focus:border-[#c9a84c]"
              >
                <option value="all" style={{ background: '#1a1a24' }}>
                  전체 자연물 (10종)
                </option>
                {NATURE_LIST.map((n) => (
                  <option key={n.name} value={n.name} style={{ background: '#1a1a24' }}>
                    {n.icon} {n.name} ({n.stemHanja})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedProfile && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedProfile(null)}
                  className="text-xs text-[#8a8578] hover:text-[#e8d5a0] cursor-pointer"
                >
                  ✕ 상세 리포트 닫기
                </button>
              </div>
              <CharacterReportCard profile={selectedProfile} showShare />
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-2.5">
            {filteredCharacters.map((p) => {
              const isSelected = selectedProfile?.code === p.code;
              return (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => setSelectedProfile(p)}
                  className={`text-left rounded-xl p-4 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[rgba(201,168,76,0.12)] border-[#c9a84c]'
                      : 'bg-[#12121a] border-[#262632] hover:border-[#c9a84c]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-[#c9a84c]">
                      #{p.code} · {p.sexagenary.hanja}({p.sexagenary.korean})
                    </span>
                    <span className="text-[11px] text-[#8a8578]">
                      {p.nature.icon} {p.nature.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{p.animal.emoji}</span>
                    <span className="text-sm font-bold text-[#e8d5a0]">{p.personality}</span>
                  </div>
                  <p className="text-xs text-[#9e988c] line-clamp-2 leading-5">
                    {p.interpretation.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
