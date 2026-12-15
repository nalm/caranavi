'use client';

import { useState } from 'react';
import Link from 'next/link';
import { animalEmojiMap, type FullCharacterProfile } from '@/lib/data';

interface CharacterReportCardProps {
  profile: FullCharacterProfile;
  nickname?: string;
  birthDate?: { year: number; month: number; day: number };
  saved?: boolean;
  showShare?: boolean;
}

type LayerTab = 'animal' | 'group' | 'nature' | 'match';

export function CharacterReportCard({
  profile,
  nickname,
  birthDate,
  saved = false,
  showShare = true,
}: CharacterReportCardProps) {
  const [activeTab, setActiveTab] = useState<LayerTab>('animal');
  const [copiedMode, setCopiedMode] = useState<'link' | 'text' | null>(null);

  const { code, personality, sexagenary, nature, animal, group, interpretation } = profile;

  async function handleCopyLink() {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({ code: String(code) });
    if (nickname?.trim()) {
      params.set('name', nickname.trim());
    }
    const url = `${window.location.origin}/?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedMode('link');
      setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      // Clipboard API unavailable
    }
  }

  async function handleCopyText() {
    const header = nickname?.trim() ? `[${nickname.trim()}님의 캐러나비 리포트]` : '[나의 캐러나비 리포트]';
    const text = [
      header,
      `• 합산수: ${code}번 (${sexagenary.hanja} · ${sexagenary.korean}일주)`,
      `• 캐릭터: ${animal.emoji} ${personality}`,
      `• 3분류: ${group.emoji} ${group.nameKo}(${group.nameEn})`,
      `• 자연물: ${nature.icon} ${nature.name} (${nature.stemHanja} · ${nature.element})`,
      '',
      `"${interpretation.summary}"`,
      interpretation.description,
      `키워드: #${interpretation.keywords.join(' #')}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode('text');
      setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <section className="relative bg-[#12121a] border border-[#c9a84c]/70 rounded-2xl px-6 sm:px-8 py-9 overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(201,168,76,0.1) 0%, transparent 55%)',
        }}
      />

      <div className="relative z-10">
        {/* Top Meta Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
          <span className="px-3 py-1 rounded-full text-xs bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.3)] text-[#e8d5a0]">
            {group.emoji} {group.nameKo} · {group.nameEn}
          </span>
          <span className="px-3 py-1 rounded-full text-xs bg-[rgba(255,255,255,0.04)] border border-[#2a2a35] text-[#b8b2a6]">
            {sexagenary.hanja}({sexagenary.korean}) 일주 · {animal.twelveStage}
          </span>
          <span className="px-3 py-1 rounded-full text-xs bg-[rgba(255,255,255,0.04)] border border-[#2a2a35] text-[#b8b2a6]">
            {nature.icon} {nature.name} ({nature.element}/{nature.polarity})
          </span>
        </div>

        {/* Hero Summary */}
        <div className="text-center">
          {nickname?.trim() && (
            <p className="text-sm text-[#b8b2a6] mb-1">
              <span className="text-[#e8d5a0] font-medium">{nickname.trim()}</span>님의 개성심리 리포트
            </p>
          )}

          <div className="flex items-baseline justify-center gap-2.5 mb-2">
            <span
              className="text-[56px] sm:text-[64px] font-black text-[#c9a84c] leading-none"
              style={{
                fontFamily: 'var(--font-serif), serif',
                textShadow: '0 0 40px rgba(201,168,76,0.28)',
              }}
            >
              {code}
            </span>
            <span className="text-xs text-[#8a8578] tracking-[2px]">/ 60 합산수</span>
          </div>

          {birthDate && (
            <div className="inline-block bg-[rgba(201,168,76,0.07)] border border-[rgba(201,168,76,0.2)] rounded-lg px-4 py-1.5 mb-6 text-xs text-[#e8d5a0]">
              양력 {birthDate.year}년 {birthDate.month}월 {birthDate.day}일
            </div>
          )}

          <div className="text-[76px] leading-none my-3">{animal.emoji}</div>
          <div className="text-sm text-[#e8d5a0] mb-1">
            {nature.icon} {nature.name}의 기질을 품은 {animal.name}
          </div>
          <h2
            className="text-[24px] sm:text-[28px] font-black text-[#c9a84c] tracking-wide mb-3"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            {personality}
          </h2>
          <p className="text-sm sm:text-base text-[#e8d5a0]/90 font-medium max-w-md mx-auto leading-relaxed">
            “{interpretation.summary}”
          </p>
        </div>

        {/* 60-Character Core Report */}
        <div className="mt-7 bg-[rgba(255,255,255,0.025)] border border-[#2a2a35] rounded-xl p-5 sm:p-6">
          <div className="flex flex-wrap gap-2 mb-4">
            {interpretation.keywords.map((kw) => (
              <span
                key={kw}
                className="px-2.5 py-1 rounded-md text-xs bg-[rgba(201,168,76,0.1)] text-[#e8d5a0] border border-[rgba(201,168,76,0.22)]"
              >
                # {kw}
              </span>
            ))}
          </div>

          <p className="text-sm text-[#ded9cf] leading-7 mb-5">{interpretation.description}</p>

          <div className="grid sm:grid-cols-2 gap-3 text-xs leading-relaxed">
            <div className="rounded-lg bg-[rgba(255,255,255,0.02)] border border-[#262632] p-3.5">
              <div className="text-[#e8a87c] font-semibold mb-1.5">✦ 유의할 포인트</div>
              <p className="text-[#b8b2a6]">{interpretation.caution}</p>
            </div>
            <div className="rounded-lg bg-[rgba(255,255,255,0.02)] border border-[#262632] p-3.5">
              <div className="text-[#c9a84c] font-semibold mb-1.5">✦ 성장을 위한 조언</div>
              <p className="text-[#b8b2a6]">{interpretation.tip}</p>
            </div>
          </div>
        </div>

        {/* 4-Layer Deep Analysis Tabs */}
        <div className="mt-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-4">
            {(
              [
                { id: 'animal', label: `${animal.emoji} 12동물 본질` },
                { id: 'group', label: `${group.emoji} 3분류 천체` },
                { id: 'nature', label: `${nature.icon} 10자연물` },
                { id: 'match', label: '💫 궁합 요약' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[rgba(201,168,76,0.18)] text-[#e8d5a0] border border-[rgba(201,168,76,0.45)]'
                    : 'bg-[rgba(255,255,255,0.03)] text-[#8a8578] border border-[#242430] hover:text-[#e8e4dc]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="bg-[rgba(255,255,255,0.02)] border border-[#262632] rounded-xl p-5 text-sm leading-7 text-[#d4cfc5]">
            {activeTab === 'animal' && (
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <h3
                      className="text-base font-bold text-[#e8d5a0]"
                      style={{ fontFamily: 'var(--font-serif), serif' }}
                    >
                      {animal.emoji} {animal.name}의 본질
                    </h3>
                    <span className="text-xs text-[#8a8578]">
                      12운성 · {animal.twelveStage}
                    </span>
                  </div>
                  <p className="text-xs text-[#a59f92] mb-2">{animal.twelveStageMeaning}</p>
                  <p className="text-sm">{animal.essence}</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-[rgba(201,168,76,0.05)] border border-[rgba(201,168,76,0.16)] p-3.5">
                    <div className="text-[#c9a84c] font-semibold mb-1.5">강점</div>
                    <ul className="space-y-1 text-[#d4cfc5] list-disc list-inside">
                      {animal.strengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg bg-[rgba(255,255,255,0.02)] border border-[#2a2a35] p-3.5">
                    <div className="text-[#e8a87c] font-semibold mb-1.5">주의할 성향</div>
                    <ul className="space-y-1 text-[#b8b2a6] list-disc list-inside">
                      {animal.watchOut.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                  <div>
                    <div className="text-[#e8d5a0] font-semibold mb-1">일 · 커리어 스타일</div>
                    <p className="text-[#b8b2a6]">{animal.workStyle}</p>
                  </div>
                  <div>
                    <div className="text-[#e8d5a0] font-semibold mb-1">관계 · 연애 스타일</div>
                    <p className="text-[#b8b2a6]">{animal.loveStyle}</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'group' && (
              <div className="space-y-3.5">
                <div>
                  <h3
                    className="text-base font-bold text-[#e8d5a0] mb-1"
                    style={{ fontFamily: 'var(--font-serif), serif' }}
                  >
                    {group.emoji} {group.nameKo} ({group.nameEn})
                  </h3>
                  <p className="text-xs text-[#c9a84c] mb-2">{group.tagline}</p>
                  <p className="text-sm">{group.summary}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {group.coreValues.map((v) => (
                    <span
                      key={v}
                      className="px-2.5 py-1 rounded-full text-xs bg-[rgba(255,255,255,0.04)] border border-[#2a2a35] text-[#d4cfc5]"
                    >
                      {v}
                    </span>
                  ))}
                </div>

                <div className="space-y-2.5 text-xs leading-relaxed pt-1">
                  <div>
                    <span className="text-[#e8d5a0] font-semibold">의사결정 방식: </span>
                    <span className="text-[#b8b2a6]">{group.decisionStyle}</span>
                  </div>
                  <div>
                    <span className="text-[#e8d5a0] font-semibold">동기부여 포인트: </span>
                    <span className="text-[#b8b2a6]">{group.motivation}</span>
                  </div>
                  <div>
                    <span className="text-[#e8d5a0] font-semibold">소통 가이드: </span>
                    <span className="text-[#b8b2a6]">{group.communicationTip}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'nature' && (
              <div className="space-y-3.5">
                <div>
                  <h3
                    className="text-base font-bold text-[#e8d5a0] mb-1"
                    style={{ fontFamily: 'var(--font-serif), serif' }}
                  >
                    {nature.icon} {nature.name} ({nature.stemHanja} · {nature.element}의 {nature.polarity}기운)
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {nature.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2 py-0.5 rounded text-xs bg-[rgba(201,168,76,0.1)] text-[#e8d5a0]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm">{nature.summary}</p>
                </div>

                <div className="space-y-2.5 text-xs leading-relaxed">
                  <div>
                    <span className="text-[#e8d5a0] font-semibold">에너지 흐름: </span>
                    <span className="text-[#b8b2a6]">{nature.energyStyle}</span>
                  </div>
                  <div>
                    <span className="text-[#e8d5a0] font-semibold">균형을 위한 조언: </span>
                    <span className="text-[#b8b2a6]">{nature.advice}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'match' && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-[rgba(201,168,76,0.06)] border border-[rgba(201,168,76,0.22)] p-4">
                    <div className="text-[#c9a84c] font-semibold mb-2.5">잘 맞는 동물 유형</div>
                    <div className="flex flex-wrap gap-2">
                      {animal.bestMatches.map((m) => (
                        <span
                          key={m}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12121a] border border-[rgba(201,168,76,0.3)] text-[#e8d5a0]"
                        >
                          <span>{animalEmojiMap[m]}</span>
                          <span>{m}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg bg-[rgba(255,255,255,0.02)] border border-[#2a2a35] p-4">
                    <div className="text-[#e8a87c] font-semibold mb-2.5">리듬 조율이 필요한 유형</div>
                    <div className="flex flex-wrap gap-2">
                      {animal.cautionMatches.map((m) => (
                        <span
                          key={m}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12121a] border border-[#2a2a35] text-[#b8b2a6]"
                        >
                          <span>{animalEmojiMap[m]}</span>
                          <span>{m}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1 text-xs">
                  <span className="text-[#8a8578]">
                    특정 상대와의 생년월일 상세 궁합이 궁금하신가요?
                  </span>
                  <Link
                    href="/compatibility"
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-[rgba(201,168,76,0.14)] border border-[rgba(201,168,76,0.35)] text-[#e8d5a0] hover:bg-[rgba(201,168,76,0.22)] transition-colors"
                  >
                    궁합 보러 가기 →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Share & Save Status */}
        {showShare && (
          <div className="mt-6 pt-5 border-t border-[#242430] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[rgba(201,168,76,0.12)] border border-[rgba(201,168,76,0.35)] text-[#e8d5a0] hover:bg-[rgba(201,168,76,0.2)] transition-colors cursor-pointer"
              >
                {copiedMode === 'link' ? '✓ 결과 링크가 복사되었습니다' : '🔗 결과 링크 복사'}
              </button>
              <button
                type="button"
                onClick={handleCopyText}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[rgba(255,255,255,0.04)] border border-[#2a2a35] text-[#d4cfc5] hover:border-[#c9a84c]/50 transition-colors cursor-pointer"
              >
                {copiedMode === 'text' ? '✓ 리포트 텍스트 복사 완료' : '📋 리포트 텍스트 복사'}
              </button>
            </div>

            {saved && (
              <span className="text-xs text-[#8a8578]">✓ 통계에 기록되었습니다</span>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
