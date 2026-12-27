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
  'inline-flex h-9 items-center justify-center rounded-full bg-brand px-4 text-xs font-bold text-white transition-colors hover:bg-brand-500';
const moreCta =
  'inline-flex h-9 items-center justify-center rounded-full border border-line bg-paper px-3.5 text-xs font-bold text-ink transition-colors hover:border-brand hover:bg-white hover:text-brand';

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
  const trimmed = normalizeFa(query);

  const filtered = useMemo(() => {
    if (!trimmed) return courses;
    const tokens = trimmed.split(' ').filter(Boolean);
    return courses.filter((c) => {
      const hay = normalizeFa(`${c.title} ${c.blurb} ${c.audience} ${c.keywords}`);
      return tokens.every((t) => hay.includes(t));
    });
  }, [courses, trimmed]);

  return (
    <div>
      {/* Top-right search bar + quick keyword chips */}
      <div className="mb-7 flex flex-col items-start gap-3">
        <div className="relative w-full max-w-xl">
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
            placeholder="جستجوی دوره با کلیدواژه (مدیریت فروشگاه، ویترین، کافی‌شاپ، KPI، فرنچایز…)"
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

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-ink-mute">جستجوی سریع:</span>
          {QUICK_TAGS.map((tag) => {
            const active = normalizeFa(query) === normalizeFa(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setQuery(active ? '' : tag)}
                className={`rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                  active
                    ? 'border-brand bg-brand text-white'
                    : 'border-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand'
                }`}
              >
                {tag}
              </button>
            );
          })}
          {trimmed && (
            <span className="mr-2 text-xs font-bold text-brand">
              ({fa(filtered.length)} دوره)
            </span>
          )}
        </div>
      </div>

      {/* Filtered Courses Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-dashed border-line bg-paper/70 p-8 text-center sm:flex-row sm:text-right">
          <div>
            <p className="text-sm font-extrabold text-ink">
              دوره‌ای با عبارت «{query.trim()}» پیدا نشد.
            </p>
            <p className="mt-1 text-xs text-ink-mute">
              کلیدواژهٔ دیگری وارد کنید یا برای مشاوره با کارشناسان آکادمی در ارتباط باشید.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setQuery('')}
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
        <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course, idx) => (
            <Reveal key={course.id} delay={idx * 0.04} className="h-full">
              <div className="group/card relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/50 hover:shadow-lift">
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
  );
}
