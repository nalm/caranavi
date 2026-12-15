'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: '진단' },
  { href: '/compatibility', label: '궁합' },
  { href: '/guide', label: '도감 · 안내' },
  { href: '/stats', label: '통계' },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-30 border-b border-[#242430] bg-[#0a0a0f]/85 backdrop-blur-md">
      <div className="max-w-2xl mx-auto px-5 h-14 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-[#c9a84c] font-bold tracking-[2px] text-sm shrink-0 hover:text-[#e8d5a0] transition-colors"
          style={{ fontFamily: 'var(--font-serif), serif' }}
        >
          <span className="text-base">✦</span>
          <span>CARANAVI</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm transition-colors ${
                  active
                    ? 'bg-[rgba(201,168,76,0.16)] text-[#e8d5a0] border border-[rgba(201,168,76,0.35)] font-medium'
                    : 'text-[#8a8578] hover:text-[#e8e4dc] hover:bg-[rgba(255,255,255,0.04)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
