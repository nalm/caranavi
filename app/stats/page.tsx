import Link from 'next/link';
import { animalEmojiMap, natureIcons } from '@/lib/data';
import { fetchStatsData } from '@/lib/stats';

export const dynamic = 'force-dynamic';

export default async function StatsPage() {
  const data = await fetchStatsData();

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-[#e8e4dc] overflow-x-hidden">
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse at 20% 50%, rgba(201,168,76,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(201,168,76,0.04) 0%, transparent 50%)',
        }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-5 py-10 pb-16">
        <header className="text-center mb-10">
          <p className="text-[11px] text-[#c9a84c]/80 tracking-[3px] uppercase mb-2">
            Live Statistics
          </p>
          <h1
            className="font-black text-[28px] sm:text-[32px] text-[#c9a84c] tracking-[3px]"
            style={{ fontFamily: 'var(--font-serif), serif' }}
          >
            캐러나비 통계
          </h1>
          {data?.configured && (
            <p className="text-[#8a8578] text-sm mt-2">
              총 <span className="text-[#c9a84c] font-bold">{data.total.toLocaleString()}</span>명이 확인했어요
            </p>
          )}
          <div className="w-[60px] h-px bg-gradient-to-r from-transparent via-[#c9a84c] to-transparent mx-auto mt-5" />
        </header>

        {!data ? (
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-10 text-center text-[#8a8578]">
            통계 데이터를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.
          </div>
        ) : !data.configured ? (
          <div className="bg-[#12121a] border border-[#2a2a35] rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[#e8d5a0] font-medium">
              Supabase 데이터베이스가 아직 연결되지 않았습니다.
            </p>
            <p className="text-xs text-[#8a8578] leading-relaxed">
              <code>.env.local</code>에 <code>NEXT_PUBLIC_SUPABASE_URL</code>과{' '}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>를 설정하면 실시간 누적 통계와 최근 조회 기록이 표시됩니다.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-block px-4 py-2 rounded-lg text-xs bg-[rgba(201,168,76,0.14)] border border-[rgba(201,168,76,0.35)] text-[#e8d5a0] hover:bg-[rgba(201,168,76,0.22)]"
              >
                진단 페이지로 돌아가기
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 3-Group Distribution */}
            {data.total > 0 && (
              <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl px-6 py-7">
                <h2
                  className="text-[#e8d5a0] text-lg font-bold mb-5 tracking-wide"
                  style={{ fontFamily: 'var(--font-serif), serif' }}
                >
                  3분류 천체 분포
                </h2>
                <div className="grid sm:grid-cols-3 gap-3">
                  {data.groupDistribution.map((g) => (
                    <div
                      key={g.id}
                      className="rounded-xl bg-[rgba(255,255,255,0.025)] border border-[#262632] p-4 text-center"
                    >
                      <div className="text-2xl mb-1">{g.emoji}</div>
                      <div className="text-sm font-bold text-[#e8d5a0]">{g.nameKo}</div>
                      <div className="text-[11px] text-[#8a8578] mb-2">{g.nameEn}</div>
                      <div className="text-xl font-black text-[#c9a84c]">{g.percent}%</div>
                      <div className="text-xs text-[#8a8578] mt-0.5">{g.count.toLocaleString()}명</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Animal Ranking */}
            <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl px-6 py-7">
              <h2
                className="text-[#e8d5a0] text-lg font-bold mb-5 tracking-wide"
                style={{ fontFamily: 'var(--font-serif), serif' }}
              >
                동물별 순위
              </h2>
              {data.animalRanking.length === 0 ? (
                <p className="text-[#8a8578] text-sm text-center py-4">아직 데이터가 없습니다.</p>
              ) : (
                <ol className="space-y-3">
                  {data.animalRanking.map((item, idx) => {
                    const emoji = animalEmojiMap[item.animal] ?? '✨';
                    const max = data.animalRanking[0].count;
                    const pct = Math.round((item.count / max) * 100);
                    return (
                      <li key={item.animal} className="flex items-center gap-3">
                        <span className="text-[#8a8578] text-xs w-5 text-right">{idx + 1}</span>
                        <span className="text-xl w-8 text-center">{emoji}</span>
                        <div className="flex-1">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-[#e8d5a0]">{item.animal}</span>
                            <span className="text-[#8a8578]">{item.count.toLocaleString()}명</span>
                          </div>
                          <div className="h-1.5 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#c9a84c] to-[#a8872e] rounded-full transition-all duration-700"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            {/* Recent */}
            <section className="bg-[#12121a] border border-[#2a2a35] rounded-2xl px-6 py-7">
              <h2
                className="text-[#e8d5a0] text-lg font-bold mb-5 tracking-wide"
                style={{ fontFamily: 'var(--font-serif), serif' }}
              >
                최근 조회
              </h2>
              {data.recent.length === 0 ? (
                <p className="text-[#8a8578] text-sm text-center py-4">아직 데이터가 없습니다.</p>
              ) : (
                <ul className="space-y-3">
                  {data.recent.map((entry, idx) => {
                    const emoji = animalEmojiMap[entry.animal] ?? '✨';
                    const natureIcon = natureIcons[entry.nature] ?? '✨';
                    const date = new Date(entry.created_at).toLocaleDateString('ko-KR', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    return (
                      <li
                        key={idx}
                        className="flex items-center gap-3 py-2.5 border-b border-[#2a2a35] last:border-0"
                      >
                        <span className="text-2xl">{emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className="font-bold text-[#e8d5a0] truncate">{entry.nickname}</span>
                            <span className="text-xs text-[#8a8578] shrink-0">
                              {natureIcon} {entry.nature}
                            </span>
                          </div>
                          <p className="text-xs text-[#8a8578] truncate">{entry.personality}</p>
                        </div>
                        <span className="text-[10px] text-[#8a8578] shrink-0">{date}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}

        <footer className="text-center mt-10 text-[#8a8578] text-xs">
          <span className="italic text-[rgba(138,133,120,0.6)] tracking-[1.5px]">vibed by nalm</span>
        </footer>
      </div>
    </main>
  );
}
