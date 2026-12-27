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
    <div className="rounded-3xl border border-line/90 bg-white p-5 shadow-card sm:p-7">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line/80 pb-5">
        <div>
          <p className="eyebrow">نقشه آموزشی</p>
          <h2 className="mt-1.5 text-xl font-black text-ink sm:text-2xl">سرفصل‌های دوره</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center divide-x divide-x-reverse divide-line rounded-xl border border-line bg-paper px-3 py-1.5 text-xs font-bold text-ink-soft">
            <span className="pl-3">{fa(modules.length)} فصل</span>
            <span className="pr-3">{fa(sessionsCount)} مبحث</span>
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-brand/25 bg-brand/[0.04] px-3.5 text-xs font-bold text-brand transition-colors hover:border-brand hover:bg-brand hover:text-white"
          >
            <span>{allOpen ? 'بستن همه' : 'باز کردن همه'}</span>
            <svg
              className={`h-3.5 w-3.5 transition-transform duration-200 ${allOpen ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.4"
              aria-hidden
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* 2-Column Collapsible Module Grid */}
      <div className="mt-5 grid items-start gap-3.5 md:grid-cols-2">
        {modules.map((mod, idx) => {
          const isOpen = openSet.has(idx);
          return (
            <div
              key={`${mod.title}-${idx}`}
              className={`overflow-hidden rounded-2xl border transition-all duration-200 ${
                isOpen
                  ? 'border-brand/30 bg-white shadow-card'
                  : 'border-line/90 bg-paper/50 hover:border-brand/25 hover:bg-white'
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3.5 p-4 text-right"
              >
                <span className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-mono text-xs font-black transition-colors ${
                      isOpen
                        ? 'bg-brand text-white shadow-sm'
                        : 'border border-line bg-white text-brand'
                    }`}
                  >
                    {fa(String(idx + 1).padStart(2, '0'))}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold leading-6 text-ink">
                      {mod.title}
                    </span>
                    {mod.items.length > 0 && (
                      <span className="mt-0.5 block text-[11px] font-semibold text-ink-mute">
                        {fa(mod.items.length)} زیرموضوع
                      </span>
                    )}
                  </span>
                </span>

                <span
                  aria-hidden
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border transition-all duration-200 ${
                    isOpen
                      ? 'rotate-180 border-brand/25 bg-brand/10 text-brand'
                      : 'border-line bg-white text-ink-mute'
                  }`}
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </button>

              {isOpen && mod.items.length > 0 && (
                <ul className="space-y-2 border-t border-line/70 bg-paper/40 px-4 py-3.5">
                  {mod.items.map((item, j) => (
                    <li
                      key={j}
                      className="flex items-start gap-2.5 text-[13px] leading-6 text-ink-soft"
                    >
                      <span className="mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gold/20 text-gold">
                        <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3" aria-hidden>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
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
