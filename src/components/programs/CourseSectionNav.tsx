'use client';

import { useEffect, useState } from 'react';

export type CourseNavItem = {
  id: string;
  label: string;
};

export function CourseSectionNav({
  items,
  registerLabel = 'ثبت‌نام و مشاوره',
}: {
  items: CourseNavItem[];
  registerLabel?: string;
}) {
  const [active, setActive] = useState(items[0]?.id ?? 'about');

  useEffect(() => {
    const ids = items.map((i) => i.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-120px 0px -55% 0px', threshold: 0.05 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  return (
    <div className="sticky top-[calc(var(--nav-h)+0.5rem)] z-20 mt-4">
      <div className="container-x">
        <nav
          aria-label="بخش‌های صفحه دوره"
          className="flex items-center justify-between gap-2 rounded-2xl border border-line/90 bg-white/95 p-1.5 shadow-card backdrop-blur-md"
        >
          <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {items.map((item) => {
              const isActive = active === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActive(item.id)}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? 'bg-brand text-white shadow-sm'
                      : 'text-ink-soft hover:bg-paper hover:text-brand'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>

          <a
            href="#register"
            className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-gold/20 px-4 py-2 text-xs font-extrabold text-ink transition-colors hover:bg-gold sm:inline-flex"
          >
            <span>{registerLabel}</span>
            <span aria-hidden>←</span>
          </a>
        </nav>
      </div>
    </div>
  );
}
