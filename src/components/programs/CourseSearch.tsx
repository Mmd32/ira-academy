'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { fa } from '@/lib/text';

export type SearchableCourse = {
  id: string;
  title: string;
  blurb: string;
  audience: string;
  sessions: number;
  hours: number;
  modelLabel: string;
  /** Flattened searchable keywords (syllabus, goals, audiences, blurb, title). */
  keywords: string;
};

const QUICK_TAGS = [
  'مدیریت فروشگاه',
  'چیدمان و ویترین',
  'رستوران و کافی‌شاپ',
  'فرنچایز',
  'KPI',
  'تیم فروش',
];

function normalizeFa(input: string): string {
  return input
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function CourseSearch({
  courses,
  eyebrow,
  title,
}: {
  courses: SearchableCourse[];
  eyebrow?: string;
  title?: string;
}) {
  const [query, setQuery] = useState('');

  const trimmed = normalizeFa(query);

  const results = useMemo(() => {
    if (!trimmed) return [];
    const tokens = trimmed.split(' ').filter(Boolean);
    return courses.filter((c) => {
      const hay = normalizeFa(`${c.title} ${c.blurb} ${c.audience} ${c.modelLabel} ${c.keywords}`);
      return tokens.every((t) => hay.includes(t));
    });
  }, [courses, trimmed]);

  return (
    <div>
      {/* Title on the right ⇄ Search + quick chips directly across on the left */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        {(eyebrow || title) && (
          <div className="min-w-0 shrink-0">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && <h2 className="mt-2.5 text-2xl sm:text-3xl lg:text-[2rem]">{title}</h2>}
          </div>
        )}

        <div className="flex w-full flex-col gap-2.5 lg:max-w-lg lg:items-end">
          <div className="relative w-full">
            <span
              aria-hidden
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-mute"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
              </svg>
            </span>

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی دوره با کلیدواژه (مدیریت فروشگاه، ویترین، کافی‌شاپ، KPI…)"
              aria-label="جستجوی دوره با کلیدواژه"
              className="h-11 w-full rounded-2xl border border-line bg-paper/70 pl-10 pr-10 text-sm text-ink shadow-sm outline-none transition-all placeholder:text-ink-mute/80 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="پاک کردن جستجو"
                className="absolute left-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-paper text-xs font-bold text-ink-mute transition-colors hover:bg-brand/10 hover:text-brand"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Keyword Chips */}
          <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
            <span className="text-[11px] font-semibold text-ink-mute">جستجوی سریع:</span>
            {QUICK_TAGS.map((tag) => {
              const active = normalizeFa(query) === normalizeFa(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setQuery(active ? '' : tag)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                    active
                      ? 'border-brand bg-brand text-white'
                      : 'border-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Results */}
      {trimmed && (
        <div className="mt-5 rounded-3xl border border-line/90 bg-paper/70 p-5 shadow-card">
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-white p-5 text-center sm:flex-row sm:text-right">
              <div>
                <p className="text-sm font-extrabold text-ink">
                  دوره‌ای با عبارت «{query.trim()}» پیدا نشد.
                </p>
                <p className="mt-0.5 text-xs text-ink-mute">
                  کلیدواژهٔ دیگری امتحان کنید یا برای طراحی دورهٔ اختصاصی با مشاوران آکادمی در ارتباط باشید.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-bold text-ink hover:border-brand hover:text-brand"
                >
                  پاک کردن
                </button>
                <Link
                  href="/contact/#advisors"
                  className="rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-500"
                >
                  مشاوره آموزشی
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-3.5 flex items-center justify-between text-xs font-bold text-ink-mute">
                <span>{fa(results.length)} دوره مرتبط پیدا شد</span>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-brand hover:underline"
                >
                  نمایش همه / بستن نتایج
                </button>
              </div>

              <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((course) => (
                  <div
                    key={course.id}
                    className="flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-card transition-all duration-200 hover:border-brand/35 hover:shadow-lift"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[10px] font-black text-gold">
                          {course.modelLabel}
                        </span>
                        {course.audience && (
                          <span className="rounded-full border border-brand/10 bg-brand/5 px-2.5 py-0.5 text-[10px] font-bold text-brand-600">
                            {course.audience}
                          </span>
                        )}
                      </div>

                      <h4 className="mt-2.5 text-sm font-extrabold leading-7 text-ink sm:text-base">
                        <Link
                          href={`/programs/${encodeURIComponent(course.id)}/`}
                          className="hover:text-brand"
                        >
                          {course.title}
                        </Link>
                      </h4>

                      <p className="mt-1.5 line-clamp-2 text-right text-xs leading-6 text-ink-soft">
                        {course.blurb.replace(/\n+/g, ' ')}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2.5 border-t border-line/80 pt-3.5">
                      <span className="block text-[11px] font-semibold text-ink-mute">
                        {fa(course.sessions)} مبحث · {fa(course.hours)} ساعت
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href={`/programs/${encodeURIComponent(course.id)}/`}
                          className="inline-flex h-9 items-center justify-center rounded-xl border border-line bg-paper px-3 text-xs font-bold text-ink transition-colors hover:border-brand hover:bg-white hover:text-brand"
                        >
                          توضیحات بیشتر
                        </Link>
                        <Link
                          href={`/register/?course=${encodeURIComponent(course.id)}`}
                          className="inline-flex h-9 items-center justify-center rounded-xl bg-brand px-3 text-xs font-bold text-white transition-colors hover:bg-brand-500"
                        >
                          ثبت‌نام
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
