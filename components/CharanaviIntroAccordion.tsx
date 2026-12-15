'use client';

import { useState } from 'react';
import Link from 'next/link';

export function CharanaviIntroAccordion() {
  const [open, setOpen] = useState(false);

  return (
    <section className="mt-8 bg-[#12121a] border border-[#2a2a35] rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[rgba(255,255,255,0.02)] transition-colors cursor-pointer"
      >
        <div>
          <span
            className="text-sm sm:text-base font-bold text-[#e8d5a0]"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            캐러나비란 무엇이며, 어떻게 계산되나요?
          </span>
          <p className="text-xs text-[#8a8578] mt-0.5">
            60갑자 일주 · 10천간 자연물 · 12운성 동물 · 3분류(달/지구/태양) 원리
          </p>
        </div>
        <span className="text-[#c9a84c] text-sm ml-3">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-6 pb-6 pt-2 border-t border-[#242430] space-y-4 text-xs sm:text-sm text-[#c8c3b8] leading-7">
          <div>
            <h3 className="text-[#e8d5a0] font-semibold mb-1">1. 캐러나비(Charanavi)의 유래</h3>
            <p>
              일본 개성심리학연구소(쓰루모토 마사히로)가 1997년 체계화한 <strong>개성심리학(동물점)</strong>의
              발전형입니다. <em>Character + Navigation</em>이라는 이름처럼, 복잡한 동양 사주명리학의
              원리를 친숙한 <strong>12가지 동물과 60가지 캐릭터</strong>로 시각화해 자기 이해와 대인관계 소통을 돕습니다.
            </p>
          </div>

          <div>
            <h3 className="text-[#e8d5a0] font-semibold mb-1">2. 계산 원리 (60갑자 일진 공식)</h3>
            <p>
              태어난 양력 날짜는 매일 1씩 순환하는 <strong>60갑자 일진(1~60번)</strong>에 대응합니다.
              기존 기사에서는 1930~2017년 연·월 환산표에 날짜를 더해 60을 빼는 방식을 썼지만,
              이 앱은 <strong>60일 주기 수학 공식</strong>으로 1900~2099년 전 연도를 오차 없이 계산합니다.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-lg bg-[rgba(255,255,255,0.025)] border border-[#262632] p-3">
              <div className="text-[#e8d5a0] font-semibold mb-1">🌙🌍☀️ 3분류 천체</div>
              <p className="text-[#9e988c]">달(관계·조화), 지구(현실·실리), 태양(개성·목표)으로 기본 태도를 구분합니다.</p>
            </div>
            <div className="rounded-lg bg-[rgba(255,255,255,0.025)] border border-[#262632] p-3">
              <div className="text-[#e8d5a0] font-semibold mb-1">🐾 12동물 (12운성)</div>
              <p className="text-[#9e988c]">사주 12운성의 생애 주기를 12가지 동물 기질로 대응합니다.</p>
            </div>
            <div className="rounded-lg bg-[rgba(255,255,255,0.025)] border border-[#262632] p-3">
              <div className="text-[#e8d5a0] font-semibold mb-1">🌿 10자연물 (10천간)</div>
              <p className="text-[#9e988c]">큰 나무부터 빗방울까지 10천간의 오행·음양 기질을 보여 줍니다.</p>
            </div>
          </div>

          <div className="pt-1">
            <Link
              href="/guide"
              className="inline-flex items-center gap-1 text-xs text-[#c9a84c] hover:text-[#e8d5a0] hover:underline"
            >
              전체 12동물 · 60캐릭터 도감 자세히 보기 →
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
