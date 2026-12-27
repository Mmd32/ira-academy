'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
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
  /** Topic phrases (syllabus headings + short tags) used for autocomplete suggestions. */
  topics: string[];
};

type Suggestion =
  | { kind: 'course'; id: string; label: string; meta: string }
  | { kind: 'topic'; label: string; courseTitle: string };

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

/** Highlights the typed substring inside a suggestion label. */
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

export function StandardCourseGrid({ courses }: { courses: StandardCourseItem[] }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);

  const trimmed = normalizeFa(query);

  // Close dropdown on outside click
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  // Live filtered courses for the 3-column grid
  const filtered = useMemo(() => {
    if (!trimmed) return courses;
    const tokens = trimmed.split(' ').filter(Boolean);
    return courses.filter((c) => {
      const hay = normalizeFa(`${c.title} ${c.blurb} ${c.audience} ${c.keywords}`);
      return tokens.every((t) => hay.includes(t));
    });
  }, [courses, trimmed]);

  // Autocomplete suggestions (courses first, then matching syllabus/topic phrases)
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
      {/* Simple, clean top search bar with live autocomplete */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div ref={boxRef} className="relative w-full max-w-lg">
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
            aria-controls="standard-course-suggestions"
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
              id="standard-course-suggestions"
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

        {trimmed && (
          <span className="text-xs font-bold text-ink-mute">
            {fa(filtered.length)} دوره پیدا شد
          </span>
        )}
      </div>

      {/* Full-width 3-column Courses Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-dashed border-line bg-paper/70 p-8 text-center sm:flex-row sm:text-right">
          <div>
            <p className="text-sm font-extrabold text-ink">
              دوره‌ای با عبارت «{query.trim()}» پیدا نشد.
            </p>
            <p className="mt-1 text-xs text-ink-mute">
              عبارت دیگری امتحان کنید یا همهٔ دوره‌ها را ببینید.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="rounded-xl border border-line bg-white px-4 py-2 text-xs font-bold text-ink hover:border-brand hover:text-brand"
          >
            نمایش همه دوره‌ها
          </button>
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
