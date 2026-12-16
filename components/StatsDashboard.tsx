'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { getAllProfiles, getFullProfile, type FullCharacterProfile } from '@/lib/data';
import type { StatsData } from '@/lib/stats';

type BoardFilter = 'all' | 'discovered' | 'missing';

export function StatsDashboard({ data }: { data: StatsData }) {
  const allProfiles = useMemo(() => getAllProfiles(), []);
  const [boardFilter, setBoardFilter] = useState<BoardFilter>('all');
  const [selectedCode, setSelectedCode] = useState<number | null>(null);

  const selectedProfile: FullCharacterProfile | null = useMemo(
    () => (selectedCode ? getFullProfile(selectedCode) : null),
    [selectedCode],
  );
  const selectedCount = selectedCode ? data.characterCounts[selectedCode] ?? 0 : 0;

  const filteredBoard = useMemo(() => {
    return allProfiles.filter((p) => {
      const count = data.characterCounts[p.code] ?? 0;
      if (boardFilter === 'discovered') return count > 0;
      if (boardFilter === 'missing') return count === 0;
      return true;
    });
  }, [allProfiles, boardFilter, data.characterCounts]);

  const top3 = data.animalRanking.filter((a) => a.count > 0).slice(0, 3);
  const maxAnimalCount = Math.max(1, data.animalRanking[0]?.count ?? 1);
  const maxElementCount = Math.max(1, ...data.elementDistribution.map((e) => e.count));

  const podiumOrder =
    top3.length >= 3
      ? [
          { item: top3[1], medal: '🥈', rank: '2위', height: 'pt-4', border: 'border-[#9ca3af]/40' },
          {
            item: top3[0],
            medal: '👑',
            rank: '1위',
            height: 'pt-0',
            border: 'border-[#c9a84c] bg-[rgba(201,168,76,0.08)]',
          },
          { item: top3[2], medal: '🥉', rank: '3위', height: 'pt-6', border: 'border-[#b47b49]/40' },
        ]
      : top3.map((item, idx) => ({
          item,
          medal: idx === 0 ? '👑' : idx === 1 ? '🥈' : '🥉',
          rank: `${idx + 1}위`,
          height: '',
          border: idx === 0 ? 'border-[#c9a84c]' : 'border-[#2a2a35]',
        }));

  return (
    <div className="space-y-7">
      {/* 1. Hero KPIs + 60-Character Collection Gauge */}
      <section className="bg-[#12121a] border border-[#c9a84c]/40 rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-xl bg-[rgba(255,255,255,0.025)] border border-[#262632] p-3.5 text-center">
            <div className="text-[11px] text-[#8a8578] mb-1">총 참여자</div>
            <div
              className="text-xl sm:text-2xl font-black text-[#c9a84c]"
              style={{ fontFamily: 'var(--font-serif), serif' }}
            >
              {data.total.toLocaleString()}명
            </div>
          </div>
          <div className="rounded-xl bg-[rgba(255,255,255,0.025)] border border-[#262632] p-3.5 text-center">
            <div className="text-[11px] text-[#8a8578] mb-1">발견된 동물</div>
            <div
              className="text-xl sm:text-2xl font-black text-[#e8d5a0]"
              style={{ fontFamily: 'var(--font-serif), serif' }}
            >
              {data.discoveredAnimals}
              <span className="text-xs font-normal text-[#8a8578]"> / 12</span>
            </div>
          </div>
          <div className="rounded-xl bg-[rgba(255,255,255,0.025)] border border-[#262632] p-3.5 text-center">
            <div className="text-[11px] text-[#8a8578] mb-1">60캐릭터 도감</div>
            <div
              className="text-xl sm:text-2xl font-black text-[#e8e4dc]"
              style={{ fontFamily: 'var(--font-serif), serif' }}
            >
              {data.discoveredCharacters}
              <span className="text-xs font-normal text-[#8a8578]"> / 60</span>
            </div>
          </div>
        </div>

        {/* Collection Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#e8d5a0] font-medium">✦ 60캐릭터 생태계 수집률</span>
            <span className="text-[#c9a84c] font-bold">{data.collectionPercent}%</span>
          </div>
          <div className="h-2.5 bg-[rgba(255,255,255,0.06)] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#a8872e] via-[#c9a84c] to-[#f0d98c] rounded-full transition-all duration-700"
              style={{ width: `${Math.max(data.collectionPercent, data.total > 0 ? 4 : 0)}%` }}
            />
          </div>
        </div>

        {/* Witty Auto-Insight Banner */}
        <div className="rounded-xl bg-[rgba(201,168,76,0.07)] border border-[rgba(201,168,76,0.22)] px-4 py-3 text-xs sm:text-sm text-[#e8d5a0] leading-relaxed">
          💬 {data.insightLine}
        </div>
      </section>

      {/* 2. 3-Group Celestial Balance */}
      <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-6 space-y-5">
        <div>
          <h2
            className="text-[#e8d5a0] text-lg font-bold tracking-wide"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            3분류 천체 밸런스
          </h2>
          <p className="text-xs text-[#8a8578] mt-0.5">
            달(관계·조화) · 지구(현실·실리) · 태양(개성·목표) 세력 분포
          </p>
        </div>

        {/* Unified Stacked Proportion Bar */}
        <div className="h-4 rounded-full overflow-hidden flex bg-[rgba(255,255,255,0.05)] border border-[#262632]">
          {data.groupDistribution.map((g) => {
            const colorClass =
              g.id === 'moon'
                ? 'bg-[#7d93d6]'
                : g.id === 'earth'
                  ? 'bg-[#6ba885]'
                  : 'bg-[#d9a84e]';
            return (
              <div
                key={g.id}
                className={`${colorClass} h-full transition-all duration-700`}
                style={{ width: `${g.percent}%` }}
                title={`${g.nameKo}: ${g.count}명 (${g.percent}%)`}
              />
            );
          })}
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {data.groupDistribution.map((g) => (
            <div
              key={g.id}
              className="rounded-xl bg-[rgba(255,255,255,0.025)] border border-[#262632] p-4 text-center"
            >
              <div className="text-2xl mb-1">{g.emoji}</div>
              <div className="text-sm font-bold text-[#e8d5a0]">{g.nameKo}</div>
              <div className="text-[10px] text-[#8a8578] tracking-widest mb-2">{g.nameEn}</div>
              <div className="text-2xl font-black text-[#c9a84c]">{g.percent}%</div>
              <div className="text-xs text-[#9e988c] mt-0.5">{g.count.toLocaleString()}명</div>
              <p className="text-[11px] text-[#8a8578] mt-2 leading-snug line-clamp-2">
                {g.tagline}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 12-Animal Podium & Full Ranking with Rarity */}
      <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              className="text-[#e8d5a0] text-lg font-bold tracking-wide"
              style={{ fontFamily: 'var(--font-serif), serif' }}
            >
              12동물 랭킹 & 희귀도
            </h2>
            <p className="text-xs text-[#8a8578] mt-0.5">
              60갑자 이론 확률(4종=6.7% · 6종=10%)과 실제 비율을 비교합니다
            </p>
          </div>
        </div>

        {/* TOP 3 Podium */}
        {podiumOrder.length > 0 && (
          <div className="grid grid-cols-3 gap-2.5 items-end">
            {podiumOrder.map(({ item, medal, rank, height, border }) => (
              <div key={item.animal} className={height}>
                <div
                  className={`rounded-xl border p-3.5 text-center bg-[rgba(255,255,255,0.02)] ${border}`}
                >
                  <div className="text-base mb-1">{medal}</div>
                  <div className="text-3xl sm:text-4xl leading-none my-1.5">{item.emoji}</div>
                  <div className="text-xs sm:text-sm font-bold text-[#e8d5a0]">{item.animal}</div>
                  <div className="text-xs text-[#c9a84c] font-bold mt-1">
                    {item.count}명 <span className="text-[#8a8578] font-normal">({item.percent}%)</span>
                  </div>
                  <div className="text-[10px] text-[#8a8578] mt-0.5">{rank}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Full 12 Animals List */}
        <ol className="space-y-3">
          {data.animalRanking.map((item, idx) => {
            const barWidth = item.count === 0 ? 0 : Math.max(6, Math.round((item.count / maxAnimalCount) * 100));
            return (
              <li key={item.animal} className="flex items-center gap-3">
                <span className="text-[#8a8578] text-xs w-5 text-right">{idx + 1}</span>
                <span className={`text-xl w-8 text-center ${item.count === 0 ? 'opacity-35 grayscale' : ''}`}>
                  {item.emoji}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className={item.count === 0 ? 'text-[#736f65]' : 'text-[#e8d5a0] font-medium'}>
                        {item.animal}
                      </span>
                      {item.rarity === 'missing' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-[rgba(255,255,255,0.04)] text-[#8a8578] border border-[#2a2a35]">
                          🔒 미발견
                        </span>
                      )}
                      {item.rarity === 'hot' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-[rgba(232,140,80,0.14)] text-[#f0a875] border border-[rgba(232,140,80,0.3)]">
                          🔥 대세
                        </span>
                      )}
                      {item.rarity === 'rare' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-[rgba(130,170,240,0.14)] text-[#a8c5f0] border border-[rgba(130,170,240,0.3)]">
                          💎 희귀
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#9e988c]">
                      {item.count}명 ({item.percent}%)
                      <span className="hidden sm:inline text-[10px] text-[#736f65] ml-1.5">
                        이론 {item.expectedPercent}%
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#c9a84c] to-[#a8872e] rounded-full transition-all duration-700"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 4. 10 Natures · Five Elements · Yin/Yang Balance */}
      <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-6 space-y-6">
        <div>
          <h2
            className="text-[#e8d5a0] text-lg font-bold tracking-wide"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            10자연물 · 오행 · 음양 밸런스
          </h2>
          <p className="text-xs text-[#8a8578] mt-0.5">
            10천간에 대응하는 타고난 자연 기질과 음양·오행의 에너지 분포
          </p>
        </div>

        {/* Yin/Yang Tug-of-War Gauge */}
        <div className="rounded-xl bg-[rgba(255,255,255,0.025)] border border-[#262632] p-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[#f0c76e] font-semibold">
              ☀️ 양(陽) 기운 {data.polarity.yangPercent}% ({data.polarity.yangCount}명)
            </span>
            <span className="text-[#a8b8e8] font-semibold">
              ({data.polarity.yinCount}명) {data.polarity.yinPercent}% 음(陰) 기운 🌙
            </span>
          </div>
          <div className="h-3 rounded-full overflow-hidden flex bg-[rgba(255,255,255,0.06)]">
            <div
              className="h-full bg-gradient-to-r from-[#d9a84e] to-[#f0c76e]"
              style={{ width: `${data.polarity.yangPercent}%` }}
            />
            <div
              className="h-full bg-gradient-to-r from-[#6d82c4] to-[#98aee8]"
              style={{ width: `${data.polarity.yinPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-[#736f65] mt-1.5">
            <span>큰 나무 · 태양 · 산 · 금속 · 바다</span>
            <span>화초 · 등불 · 대지 · 보석 · 빗방울</span>
          </div>
        </div>

        {/* Five Elements */}
        <div className="grid grid-cols-5 gap-2">
          {data.elementDistribution.map((el) => {
            const fillPct = el.count === 0 ? 0 : Math.max(12, Math.round((el.count / maxElementCount) * 100));
            return (
              <div
                key={el.element}
                className="rounded-xl bg-[rgba(255,255,255,0.02)] border border-[#262632] p-3 text-center flex flex-col items-center"
              >
                <span className="text-xl mb-1">{el.icon}</span>
                <span className="text-xs font-bold text-[#e8d5a0]">{el.element}</span>
                <div className="w-2 h-12 bg-[rgba(255,255,255,0.06)] rounded-full overflow-hidden flex items-end my-2">
                  <div
                    className="w-full bg-gradient-to-t from-[#a8872e] to-[#e8c76e] rounded-full"
                    style={{ height: `${fillPct}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#c9a84c]">{el.percent}%</span>
                <span className="text-[10px] text-[#8a8578]">{el.count}명</span>
              </div>
            );
          })}
        </div>

        {/* 10 Natures Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {data.natureRanking.map((n) => (
            <div
              key={n.name}
              className={`rounded-xl border p-3 text-center ${
                n.count > 0
                  ? 'bg-[rgba(255,255,255,0.025)] border-[#2a2a35]'
                  : 'bg-[rgba(255,255,255,0.01)] border-[#1f1f29] opacity-55'
              }`}
            >
              <div className="text-lg">{n.icon}</div>
              <div className="text-xs font-semibold text-[#e8d5a0] mt-1">{n.name}</div>
              <div className="text-[10px] text-[#8a8578]">
                {n.stemHanja} · {n.element}/{n.polarity}
              </div>
              <div className="text-xs font-bold text-[#c9a84c] mt-1">
                {n.count}명 <span className="text-[10px] text-[#8a8578] font-normal">({n.percent}%)</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. 60-Character Collection Board & Top/Rare Highlights */}
      <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-6 space-y-6">
        <div>
          <h2
            className="text-[#e8d5a0] text-lg font-bold tracking-wide"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            60가지 세부 캐릭터 수집 도감
          </h2>
          <p className="text-xs text-[#8a8578] mt-0.5">
            발견된 캐릭터는 금빛으로 켜집니다. 카드를 눌러 세부 해설을 확인해 보세요!
          </p>
        </div>

        {/* Popular TOP 5 & Rare 1-of-1 Highlights */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="rounded-xl bg-[rgba(201,168,76,0.05)] border border-[rgba(201,168,76,0.22)] p-4">
            <div className="text-xs font-bold text-[#c9a84c] mb-3">🏆 최다 등장 세부 유형 TOP 5</div>
            {data.topCharacters.length === 0 ? (
              <p className="text-xs text-[#8a8578]">아직 데이터가 없습니다.</p>
            ) : (
              <ul className="space-y-2">
                {data.topCharacters.map((c, idx) => (
                  <li key={c.code}>
                    <button
                      type="button"
                      onClick={() => setSelectedCode(c.code)}
                      className="w-full flex items-center justify-between gap-2 text-left text-xs hover:bg-[rgba(255,255,255,0.04)] rounded-lg px-2 py-1.5 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="text-[#8a8578] w-4">{idx + 1}.</span>
                        <span>{c.emoji}</span>
                        <span className="text-[#e8d5a0] truncate">
                          #{c.code} {c.personality}
                        </span>
                      </span>
                      <span className="text-[#c9a84c] font-bold shrink-0">{c.count}명</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl bg-[rgba(255,255,255,0.02)] border border-[#262632] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-[#a8c5f0]">💎 단 1명뿐인 레어 유형</span>
              <span className="text-[11px] text-[#8a8578]">총 {data.totalRareCount}종</span>
            </div>
            {data.rareCharacters.length === 0 ? (
              <p className="text-xs text-[#8a8578]">현재 모든 발견 유형이 2명 이상입니다.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {data.rareCharacters.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setSelectedCode(c.code)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] bg-[#12121a] border border-[#2a2a35] text-[#d4cfc5] hover:border-[#c9a84c]/60 cursor-pointer"
                  >
                    <span>{c.emoji}</span>
                    <span>
                      #{c.code} {c.personality}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Board Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(
              [
                { id: 'all', label: '전체 60' },
                { id: 'discovered', label: `발견됨 (${data.discoveredCharacters})` },
                { id: 'missing', label: `미발견 🔒 (${60 - data.discoveredCharacters})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBoardFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                  boardFilter === tab.id
                    ? 'bg-[rgba(201,168,76,0.18)] text-[#e8d5a0] border border-[rgba(201,168,76,0.45)]'
                    : 'bg-[rgba(255,255,255,0.03)] text-[#8a8578] border border-[#242430] hover:text-[#e8e4dc]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[#8a8578]">칸을 눌러 해설 보기</span>
        </div>

        {/* Selected Character Inline Preview */}
        {selectedProfile && (
          <div className="rounded-xl bg-[rgba(201,168,76,0.07)] border border-[#c9a84c]/60 p-4 sm:p-5 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedProfile.animal.emoji}</span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#c9a84c]">
                      #{selectedProfile.code} · {selectedProfile.sexagenary.hanja}(
                      {selectedProfile.sexagenary.korean})
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#12121a] border border-[rgba(201,168,76,0.35)] text-[#e8d5a0]">
                      {selectedCount > 0 ? `현재 ${selectedCount}명 발견` : '🔒 아직 미발견'}
                    </span>
                  </div>
                  <h3
                    className="text-base font-bold text-[#e8d5a0] mt-0.5"
                    style={{ fontFamily: 'var(--font-serif), serif' }}
                  >
                    {selectedProfile.personality}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCode(null)}
                className="text-xs text-[#8a8578] hover:text-[#e8e4dc] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#e8d5a0]/90 font-medium">
              “{selectedProfile.interpretation.summary}”
            </p>
            <p className="text-xs text-[#c8c3b8] leading-6">
              {selectedProfile.interpretation.description}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {selectedProfile.interpretation.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 rounded text-[11px] bg-[#12121a] text-[#c9a84c]"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
              <Link
                href={`/?code=${selectedProfile.code}`}
                className="text-xs text-[#c9a84c] hover:underline"
              >
                전체 리포트 열기 →
              </Link>
            </div>
          </div>
        )}

        {/* 60-Slot Matrix Grid */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {filteredBoard.map((p) => {
            const count = data.characterCounts[p.code] ?? 0;
            const discovered = count > 0;
            const isSelected = selectedCode === p.code;
            return (
              <button
                key={p.code}
                type="button"
                onClick={() => setSelectedCode(isSelected ? null : p.code)}
                title={`#${p.code} ${p.personality} (${count}명)`}
                className={`rounded-xl p-2 text-center border transition-all cursor-pointer flex flex-col items-center justify-center ${
                  isSelected
                    ? 'border-[#f0d98c] bg-[rgba(201,168,76,0.22)] scale-[1.03]'
                    : discovered
                      ? 'border-[rgba(201,168,76,0.4)] bg-[rgba(201,168,76,0.08)] hover:border-[#c9a84c]'
                      : 'border-[#1f1f2a] bg-[rgba(255,255,255,0.015)] opacity-55 hover:opacity-85'
                }`}
              >
                <span className="text-[10px] text-[#8a8578] leading-none">#{p.code}</span>
                <span className={`text-lg my-1 leading-none ${discovered ? '' : 'grayscale opacity-50'}`}>
                  {discovered ? p.animal.emoji : '🔒'}
                </span>
                <span
                  className={`text-[10px] leading-none font-semibold ${
                    discovered ? 'text-[#c9a84c]' : 'text-[#615d55]'
                  }`}
                >
                  {discovered ? `${count}명` : '?'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. Anonymous Decade & Season Insights */}
      <section className="grid sm:grid-cols-2 gap-4">
        <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-5 space-y-3.5">
          <h2
            className="text-[#e8d5a0] text-base font-bold"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            출생 세대 분포
          </h2>
          <div className="space-y-2.5">
            {data.decadeDistribution.map((d) => (
              <div key={d.key}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#d4cfc5]">
                    {d.emoji} {d.label}
                  </span>
                  <span className="text-[#9e988c]">
                    {d.count}명 ({d.percent}%)
                  </span>
                </div>
                <div className="h-1.5 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#c9a84c] to-[#a8872e] rounded-full"
                    style={{ width: `${d.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-5 space-y-3.5">
          <h2
            className="text-[#e8d5a0] text-base font-bold"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            태어난 계절 분포
          </h2>
          <div className="space-y-2.5">
            {data.seasonDistribution.map((s) => (
              <div key={s.key}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#d4cfc5]">
                    {s.emoji} {s.label}
                  </span>
                  <span className="text-[#9e988c]">
                    {s.count}명 ({s.percent}%)
                  </span>
                </div>
                <div className="h-1.5 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#a8872e] to-[#e8c76e] rounded-full"
                    style={{ width: `${s.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="text-center pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold
            bg-gradient-to-br from-[#c9a84c] to-[#a8872e] text-[#0a0a0f]
            hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(201,168,76,0.28)] transition-all"
          style={{ fontFamily: 'var(--font-serif), serif' }}
        >
          내 캐릭터로 미발견 도감 채우러 가기 →
        </Link>
      </div>
    </div>
  );
}
