'use client';

import { useState } from 'react';
import type { CourseSyllabusItem } from '@/content/course-details';
import { fa } from '@/lib/text';

export function CourseSyllabusAccordion({
  modules,
  sessionsCount,
}: {
  modules: CourseSyllabusItem[];
  sessionsCount: number;
}) {
  const [openSet, setOpenSet] = useState<Set<number>>(() => new Set([0]));
  const allOpen = openSet.size === modules.length;

  const toggle = (idx: number) => {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleAll = () => {
    setOpenSet(allOpen ? new Set() : new Set(modules.map((_, i) => i)));
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">نقشه آموزشی</p>
          <h2 className="mt-2 text-xl font-black text-ink sm:text-2xl">سرفصل‌های دوره</h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-ink-mute">
            {fa(modules.length)} فصل · {fa(sessionsCount)} مبحث
          </span>
          <button
            type="button"
            onClick={toggleAll}
            className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-bold text-brand transition-colors hover:border-brand hover:bg-brand hover:text-white"
          >
            {allOpen ? 'بستن همه' : 'باز کردن همه'}
          </button>
        </div>
      </div>

      <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
        {modules.map((mod, idx) => {
          const isOpen = openSet.has(idx);
          return (
            <div
              key={`${mod.title}-${idx}`}
              className={`overflow-hidden rounded-3xl border bg-white transition-all duration-200 ${
                isOpen
                  ? 'border-brand/25 shadow-card'
                  : 'border-line/90 hover:border-brand/25 hover:shadow-card'
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-right"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg font-mono text-xs font-black transition-colors ${
                      isOpen ? 'bg-brand text-white' : 'bg-paper text-brand'
                    }`}
                  >
                    {fa(String(idx + 1).padStart(2, '0'))}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold leading-6 text-ink">
                      {mod.title}
                    </span>
                    {!isOpen && mod.items.length > 0 && (
                      <span className="mt-0.5 block text-[11px] font-medium text-ink-mute">
                        {fa(mod.items.length)} زیرموضوع
                      </span>
                    )}
                  </span>
                </span>

                <span
                  aria-hidden
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-xs text-ink-mute transition-transform duration-200 ${
                    isOpen ? 'rotate-180 border-brand/30 bg-brand/5 text-brand' : 'bg-paper'
                  }`}
                >
                  ▾
                </span>
              </button>

              {isOpen && mod.items.length > 0 && (
                <ul className="divide-y divide-line/60 border-t border-line/70 px-5 py-1.5">
                  {mod.items.map((item, j) => (
                    <li
                      key={j}
                      className="flex items-start gap-2.5 py-2.5 text-sm leading-6 text-ink-soft"
                    >
                      <span className="mt-1 shrink-0 text-xs font-black text-gold">←</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
