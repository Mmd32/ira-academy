'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Reveal } from '@/components/Reveal';
import { CourseBlurb } from '@/components/CourseBlurb';
import { fa } from '@/lib/text';

export type StandardCourseItem = {
  id: string;
  title: string;
  blurb: string;
  audience: string;
  sessions: number;
  hours: number;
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

const registerCta =
  'inline-flex h-9 items-center justify-center rounded-xl bg-brand px-4 text-xs font-bold text-white transition-colors hover:bg-brand-500';
const moreCta =
  'inline-flex h-9 items-center justify-center rounded-xl border border-line bg-paper px-3.5 text-xs font-bold text-ink transition-colors hover:border-brand hover:bg-white hover:text-brand';

function normalizeFa(input: string): string {
  return input
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function StandardCourseGrid({ courses }: { courses: StandardCourseItem[] }) {
  const [query, setQuery] = useState('');
  const [selectedAudience, setSelectedAudience] = useState('');

  const trimmed = normalizeFa(query);

  const audiences = useMemo(() => {
    const unique = Array.from(new Set(courses.map((c) => c.audience.trim()).filter(Boolean)));
    return unique;
  }, [courses]);

  const filtered = useMemo(() => {
    const tokens = trimmed ? trimmed.split(' ').filter(Boolean) : [];
    return courses.filter((c) => {
      if (selectedAudience && c.audience.trim() !== selectedAudience) return false;
      if (tokens.length === 0) return true;
      const hay = normalizeFa(`${c.title} ${c.blurb} ${c.audience} ${c.keywords}`);
      return tokens.every((t) => hay.includes(t));
    });
  }, [courses, trimmed, selectedAudience]);

  const hasFilter = Boolean(trimmed || selectedAudience);

  const resetAll = () => {
    setQuery('');
    setSelectedAudience('');
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[17.5rem_1fr]">
      {/* ================= STICKY RIGHT SIDEBAR (SEARCH & FILTERS) ================= */}
      <aside className="overflow-hidden rounded-3xl border border-line/90 bg-white shadow-card lg:sticky lg:top-[calc(var(--nav-h)+1.25rem)]">
        {/* Navy Compact Header */}
        <div className="navy-stage relative flex items-center justify-between gap-2 px-5 py-3.5 text-white">
          <div className="navy-grid absolute inset-0" aria-hidden />
          <div className="relative flex items-center gap-2">
            <svg className="h-4 w-4 text-gold-soft" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
            </svg>
            <h2 className="text-sm font-black text-white">جستجو و فیلتر</h2>
          </div>
          <span className="relative rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 text-[11px] font-bold text-gold-soft">
            {fa(filtered.length)} دوره
          </span>
        </div>

        <div className="space-y-5 p-5">
          {/* Keyword Search Input */}
          <div>
            <label htmlFor="standard-course-search" className="block text-xs font-extrabold text-ink">
              جستجو با کلیدواژه
            </label>
            <div className="relative mt-2">
              <span
                aria-hidden
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
                </svg>
              </span>
              <input
                id="standard-course-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ویترین، KPI، کافه، فرنچایز…"
                className="h-10 w-full rounded-xl border border-line bg-paper/80 pl-9 pr-9 text-xs text-ink outline-none transition-all placeholder:text-ink-mute/80 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="پاک کردن جستجو"
                  className="absolute left-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-white text-[11px] font-bold text-ink-mute hover:text-brand"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Quick Keyword Chips */}
          <div className="border-t border-line/70 pt-4">
            <p className="text-xs font-extrabold text-ink">کلیدواژه‌های سریع</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {QUICK_TAGS.map((tag) => {
                const active = normalizeFa(query) === normalizeFa(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(active ? '' : tag)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      active
                        ? 'border-brand bg-brand text-white'
                        : 'border-line bg-paper/70 text-ink-soft hover:border-brand/40 hover:bg-white hover:text-brand'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audience Role Filter */}
          {audiences.length > 1 && (
            <div className="border-t border-line/70 pt-4">
              <p className="text-xs font-extrabold text-ink">مخاطب دوره</p>
              <div className="mt-2.5 space-y-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedAudience('')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-right text-xs font-bold transition-colors ${
                    selectedAudience === ''
                      ? 'bg-brand/10 text-brand'
                      : 'text-ink-soft hover:bg-paper hover:text-ink'
                  }`}
                >
                  <span>همه مخاطبین</span>
                  <span className="text-[11px] opacity-70">{fa(courses.length)}</span>
                </button>
                {audiences.map((aud) => {
                  const active = selectedAudience === aud;
                  const count = courses.filter((c) => c.audience.trim() === aud).length;
                  return (
                    <button
                      key={aud}
                      type="button"
                      onClick={() => setSelectedAudience(active ? '' : aud)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-right text-xs font-bold transition-colors ${
                        active
                          ? 'bg-brand/10 text-brand'
                          : 'text-ink-soft hover:bg-paper hover:text-ink'
                      }`}
                    >
                      <span className="truncate">{aud}</span>
                      <span className="text-[11px] opacity-70">{fa(count)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Reset Filters Button */}
          {hasFilter && (
            <button
              type="button"
              onClick={resetAll}
              className="w-full rounded-xl border border-brand/25 bg-brand/[0.04] py-2 text-xs font-bold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              پاک کردن همه فیلترها
            </button>
          )}
        </div>
      </aside>

      {/* ================= LEFT MAIN COLUMN: COURSE CARDS GRID ================= */}
      <div className="min-w-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-dashed border-line bg-paper/70 p-8 text-center sm:flex-row sm:text-right">
            <div>
              <p className="text-sm font-extrabold text-ink">
                دوره‌ای مطابق فیلتر انتخاب‌شده پیدا نشد.
              </p>
              <p className="mt-1 text-xs text-ink-mute">
                کلیدواژهٔ دیگری امتحان کنید یا همهٔ فیلترها را پاک کنید.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={resetAll}
                className="rounded-xl border border-line bg-white px-4 py-2 text-xs font-bold text-ink hover:border-brand hover:text-brand"
              >
                نمایش همه دوره‌ها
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
          <div className="grid auto-rows-fr gap-5 sm:grid-cols-2">
            {filtered.map((course, idx) => (
              <Reveal key={course.id} delay={idx * 0.04} className="h-full">
                <div className="group/card relative flex h-full flex-col overflow-hidden rounded-3xl border border-line/90 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/50 hover:shadow-lift">
                  <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-l from-transparent via-gold/70 to-transparent opacity-0 transition-opacity duration-300 group-hover/card:opacity-100" />
                  <span className="w-fit rounded-full border border-brand/10 bg-brand/5 px-3 py-1 text-[10px] font-bold text-brand-600">
                    {course.audience}
                  </span>
                  <h2 className="mt-3 text-base font-extrabold leading-8 text-ink">
                    <Link
                      href={`/programs/${encodeURIComponent(course.id)}/`}
                      className="transition-colors hover:text-brand"
                    >
                      {course.title}
                    </Link>
                  </h2>
                  <CourseBlurb
                    text={course.blurb}
                    className="mt-2 flex-1 text-sm leading-7 text-ink-soft"
                  />
                  <div className="mt-5 space-y-3 border-t border-line pt-4">
                    <span className="block text-xs font-semibold text-ink-mute">
                      {fa(course.sessions)} مبحث · {fa(course.hours)} ساعت
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={`/programs/${encodeURIComponent(course.id)}/`}
                        className={moreCta}
                      >
                        توضیحات بیشتر
                      </Link>
                      <Link
                        href={`/register/?course=${encodeURIComponent(course.id)}`}
                        className={registerCta}
                      >
                        ثبت‌نام
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
