'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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
  /** Syllabus headings and items for live autocomplete suggestions. */
  topics: string[];
};

type Suggestion =
  | { kind: 'course'; id: string; label: string; meta: string }
  | { kind: 'topic'; label: string; courseTitle: string };

function normalizeFa(input: string): string {
  return input
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function Highlighted({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = normalizeFa(text).indexOf(normalizeFa(q));
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-gold/25 px-0.5 font-extrabold text-brand">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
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
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);

  const trimmed = normalizeFa(query);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const results = useMemo(() => {
    if (!trimmed) return [];
    const tokens = trimmed.split(' ').filter(Boolean);
    return courses.filter((c) => {
      const hay = normalizeFa(`${c.title} ${c.blurb} ${c.audience} ${c.modelLabel} ${c.keywords}`);
      return tokens.every((t) => hay.includes(t));
    });
  }, [courses, trimmed]);

  const suggestions = useMemo<Suggestion[]>(() => {
    if (!trimmed) return [];
    const tokens = trimmed.split(' ').filter(Boolean);
    const out: Suggestion[] = [];
    const seen = new Set<string>();

    for (const c of courses) {
      const hay = normalizeFa(`${c.title} ${c.audience} ${c.blurb}`);
      if (tokens.every((t) => hay.includes(t))) {
        out.push({
          kind: 'course',
          id: c.id,
          label: c.title,
          meta: `${fa(c.hours)} ساعت · ${c.audience}`,
        });
        seen.add(normalizeFa(c.title));
      }
    }

    for (const c of courses) {
      for (const topic of c.topics) {
        const norm = normalizeFa(topic);
        if (seen.has(norm)) continue;
        if (tokens.every((t) => norm.includes(t))) {
          seen.add(norm);
          out.push({ kind: 'topic', label: topic, courseTitle: c.title });
          if (out.length >= 7) return out;
        }
      }
    }

    return out.slice(0, 7);
  }, [courses, trimmed]);

  const showDropdown = open && trimmed.length > 0 && suggestions.length > 0;

  const pickSuggestion = (item: Suggestion) => {
    setQuery(item.label);
    setOpen(false);
    setActiveIdx(-1);
  };

  return (
    <div>
      {/* Title on the right ⇄ Simple autocomplete search directly across on the left */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        {(eyebrow || title) && (
          <div className="min-w-0 shrink-0">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && <h2 className="mt-2.5 text-2xl sm:text-3xl lg:text-[2rem]">{title}</h2>}
          </div>
        )}

        <div ref={boxRef} className="relative w-full lg:max-w-md">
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
            role="combobox"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIdx(-1);
            }}
            onKeyDown={(e) => {
              if (!showDropdown) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => (i + 1) % suggestions.length);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
              } else if (e.key === 'Enter' && activeIdx >= 0) {
                e.preventDefault();
                pickSuggestion(suggestions[activeIdx]);
              } else if (e.key === 'Escape') {
                setOpen(false);
              }
            }}
            placeholder="جستجوی دوره… مثلاً مدیریت، ویترین، کافی‌شاپ، KPI"
            aria-label="جستجوی دوره"
            aria-expanded={showDropdown}
            aria-controls="programs-course-suggestions"
            aria-autocomplete="list"
            className="h-11 w-full rounded-2xl border border-line bg-paper/70 pl-10 pr-10 text-sm text-ink shadow-sm outline-none transition-all placeholder:text-ink-mute/80 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/15"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setOpen(false);
                setActiveIdx(-1);
              }}
              aria-label="پاک کردن جستجو"
              className="absolute left-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-paper text-xs font-bold text-ink-mute transition-colors hover:bg-brand/10 hover:text-brand"
            >
              ✕
            </button>
          )}

          {/* Autocomplete Dropdown */}
          {showDropdown && (
            <ul
              id="programs-course-suggestions"
              role="listbox"
              className="absolute inset-x-0 top-[calc(100%+0.4rem)] z-30 overflow-hidden rounded-2xl border border-line bg-white py-1.5 shadow-lift"
            >
              {suggestions.map((item, i) => {
                const isActive = i === activeIdx;
                return (
                  <li key={`${item.kind}-${item.label}`} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pickSuggestion(item)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-right transition-colors ${
                        isActive ? 'bg-brand/[0.06]' : 'hover:bg-paper'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            item.kind === 'course'
                              ? 'bg-brand/10 text-brand'
                              : 'bg-gold/15 text-gold'
                          }`}
                        >
                          {item.kind === 'course' ? 'دوره' : 'سرفصل'}
                        </span>
                        <span className="truncate text-xs font-bold text-ink sm:text-[13px]">
                          <Highlighted text={item.label} query={query} />
                        </span>
                      </span>
                      <span className="hidden shrink-0 text-[11px] text-ink-mute sm:inline">
                        {item.kind === 'course' ? item.meta : item.courseTitle}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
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
                  عبارت دیگری امتحان کنید یا برای مشاوره با کارشناسان آکادمی در ارتباط باشید.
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
                  بستن نتایج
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
