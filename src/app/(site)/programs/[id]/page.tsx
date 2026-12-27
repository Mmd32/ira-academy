import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Reveal } from '@/components/Reveal';
import { LeadForm } from '@/components/LeadForm';
import { PhoneLinks } from '@/components/PhoneLinks';
import { JsonLd } from '@/components/JsonLd';
import { CourseSyllabusAccordion } from '@/components/programs/CourseAccordion';
import { resolveCourseDetails } from '@/content/course-details';
import { breadcrumbSchema } from '@/lib/seo';
import { siteUrl } from '@/lib/site-url';
import { fa } from '@/lib/text';
import { getCourseById, getSite, getVisibleCourses } from '@/server/content';
import { getPerson } from '@/server/people';

export const dynamic = 'force-dynamic';

type Props = { params: { id: string } };

const COURSE_HERO_IMAGES: Record<string, string> = {
  'store-management-1': '/media/articles/browsing-not-buying.webp',
  'store-management-2': '/media/articles/retail-brand-touchpoint.webp',
  'visual-merchandising': '/media/articles/retail-boutique.webp',
  'fnb-cafe-management': '/media/academy-about.webp',
  franchise: '/media/articles/retail-brand-touchpoint.webp',
};

export function generateMetadata({ params }: Props): Metadata {
  const course = getCourseById(params.id);
  if (!course) return {};

  const site = getSite();
  const url = `/programs/${encodeURIComponent(course.id)}/`;
  const description = course.blurb.replace(/\s+/g, ' ').trim();

  return {
    title: course.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: `${course.title} | ${site.brand}`,
      description,
      siteName: site.brand,
      locale: 'fa_IR',
    },
  };
}

export default function CourseLandingPage({ params }: Props) {
  const course = getCourseById(params.id);
  if (!course) notFound();

  const site = getSite();
  const details = resolveCourseDetails(course.id, course.blurb, course.audience, course.details);
  const instructor = details.instructorSlug ? getPerson(details.instructorSlug) : undefined;
  const heroPhoto = COURSE_HERO_IMAGES[course.id] ?? '/media/academy-about.webp';
  const others = getVisibleCourses()
    .filter((c) => c.model === course.model && c.id !== course.id)
    .slice(0, 3);

  const aboutParagraphs = details.about
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const navLinks = [
    { href: '#about', label: 'درباره دوره' },
    { href: '#at-a-glance', label: 'دوره در یک نگاه' },
    ...(details.syllabus.length > 0 ? [{ href: '#syllabus', label: 'سرفصل‌ها' }] : []),
    { href: '#audience', label: 'مخاطبین و اهداف' },
    { href: '#certificate', label: instructor ? 'گواهینامه و مدرس' : 'گواهینامه' },
    { href: '#register', label: 'ثبت‌نام و مشاوره' },
  ];

  const courseSchema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: aboutParagraphs[0] ?? course.blurb,
    inLanguage: 'fa-IR',
    url: `${siteUrl}/programs/${encodeURIComponent(course.id)}/`,
    provider: {
      '@type': 'Organization',
      name: site.brand,
      url: siteUrl,
    },
    ...(course.hours > 0
      ? {
          hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: details.format,
            courseWorkload: `PT${course.hours}H`,
          },
        }
      : {}),
  };

  const journeySteps = [
    { num: '۰۱', title: 'آموزش استاندارد' },
    { num: '۰۲', title: 'تمرین و ابزار عملی' },
    { num: '۰۳', title: 'ارزیابی و گواهینامه' },
  ];

  return (
    <div className="bg-paper">
      <JsonLd data={courseSchema} />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'خانه', path: '/' },
          { name: 'برنامه‌های آموزشی', path: '/programs/' },
          ...(course.model === 'standard'
            ? [{ name: 'دوره‌های استاندارد', path: '/programs/standard/' }]
            : []),
          { name: course.title, path: `/programs/${encodeURIComponent(course.id)}/` },
        ])}
      />

      {/* ================= FLOATING ROUNDED HERO BANNER WITH PHOTO FADE ================= */}
      <div className="container-x pt-[calc(var(--nav-h)+1.25rem)]">
        <header className="relative overflow-hidden rounded-3xl bg-[#0E1A40] text-white shadow-lift">
          {/* Left photographic stage smoothly fading into the deep navy canvas */}
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[46%] sm:block" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroPhoto}
              alt=""
              className="h-full w-full object-cover object-center opacity-85"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(14,26,64,0.12) 0%, rgba(14,26,64,0.45) 45%, rgba(14,26,64,0.92) 78%, #0E1A40 100%)',
              }}
            />
          </div>

          <div className="relative z-10 px-6 py-7 sm:max-w-[66%] sm:px-9 sm:py-9 lg:px-10 lg:py-10">
            <nav aria-label="مسیر" className="flex flex-wrap items-center gap-2 text-xs text-white/60">
              <Link href="/" className="transition-colors hover:text-gold-soft">
                خانه
              </Link>
              <span className="text-gold/60">·</span>
              <Link href="/programs/standard/" className="transition-colors hover:text-gold-soft">
                دوره‌های استاندارد
              </Link>
              <span className="text-gold/60">·</span>
              <span className="text-white/80">
                {fa(course.hours)} ساعت · {fa(course.sessions)} مبحث
              </span>
            </nav>

            <h1 className="mt-3 text-balance text-xl font-black leading-[1.45] text-white sm:text-2xl lg:text-[2rem]">
              {course.title}
            </h1>

            <p className="mt-2 text-right text-xs leading-6 text-white/70 sm:text-sm">
              {course.audience ? `ویژه ${course.audience} · ` : ''}
              {details.format} · {details.certificateTitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="#register"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gold px-5 text-xs font-extrabold text-ink shadow-card transition-all hover:-translate-y-0.5 hover:bg-gold-soft sm:text-sm"
              >
                <span>مشاوره و پیش‌ثبت‌نام</span>
                <span aria-hidden>←</span>
              </a>
              {details.syllabus.length > 0 && (
                <a
                  href="#syllabus"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:border-gold/60 hover:bg-white/10 sm:text-sm"
                >
                  سرفصل‌های دوره
                </a>
              )}
            </div>
          </div>
        </header>
      </div>

      {/* ================= STICKY QUICK NAVIGATION ================= */}
      <div className="sticky top-[var(--nav-h)] z-20 mt-4 border-y border-line/80 bg-paper/90 backdrop-blur-md">
        <div className="container-x flex items-center gap-1 overflow-x-auto py-2 text-xs font-bold [scrollbar-width:none] sm:gap-1.5 [&::-webkit-scrollbar]:hidden">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-full px-3.5 py-1.5 text-ink-soft transition-colors hover:bg-white hover:text-brand hover:shadow-sm"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>

      {/* ================= ROW 1: ABOUT CARD (RIGHT) ⇄ AT-A-GLANCE CARD (LEFT) ================= */}
      <section id="about" className="scroll-mt-36 py-7 sm:py-8">
        <div className="container-x grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
          {/* Right: Clean White About Card */}
          <div className="rounded-3xl border border-line/90 bg-white p-6 shadow-card sm:p-8">
            <p className="eyebrow">معرفی دوره</p>
            <h2 className="mt-2 text-xl font-black text-ink sm:text-2xl">درباره دوره</h2>

            <div className="mt-4 space-y-3.5 text-sm leading-8 text-ink-soft sm:text-[15px]">
              {aboutParagraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {/* Clean minimal 3-step progression with arrows */}
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line/80 pt-5 text-xs font-bold text-ink sm:gap-2.5">
              {journeySteps.map((step, idx) => (
                <div key={step.num} className="flex items-center gap-2 sm:gap-2.5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-1.5">
                    <span className="font-mono text-[11px] font-black text-gold">{step.num}</span>
                    <span>{step.title}</span>
                  </span>
                  {idx < journeySteps.length - 1 && (
                    <span aria-hidden className="text-gold">←</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Left: Executive Architectural At-a-Glance Card */}
          <aside
            id="at-a-glance"
            className="order-first scroll-mt-36 overflow-hidden rounded-3xl border border-brand/15 bg-white shadow-lift lg:order-none"
          >
            {/* Navy Top Stage with Key Metrics */}
            <div className="navy-stage relative border-b border-gold/25 px-5 pb-5 pt-4 text-white">
              <div className="navy-grid absolute inset-0" aria-hidden />
              <div className="relative flex items-center justify-between gap-2">
                <h2 className="text-sm font-black text-white">دوره در یک نگاه</h2>
                <span className="rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-gold-soft">
                  Retail PRO
                </span>
              </div>

              <div className="relative mt-4 grid grid-cols-2 divide-x divide-x-reverse divide-white/15 rounded-2xl border border-white/10 bg-white/[0.06] py-3 text-center">
                <div className="px-2">
                  <div className="text-lg font-black leading-none text-gold-soft">
                    {course.hours > 0 ? fa(course.hours) : '—'}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-white/70">ساعت آموزش</div>
                </div>
                <div className="px-2">
                  <div className="text-lg font-black leading-none text-gold-soft">
                    {course.sessions > 0 ? fa(course.sessions) : '—'}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-white/70">مبحث تخصصی</div>
                </div>
              </div>
            </div>

            {/* 2x2 Architectural Spec Grid */}
            <div className="grid grid-cols-2 divide-y divide-line/70">
              <div className="border-l border-line/70 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-mute">
                  <svg className="h-3.5 w-3.5 shrink-0 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>نحوه اجرا</span>
                </div>
                <div className="mt-1.5 text-xs font-extrabold leading-5 text-ink">
                  {details.format}
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-mute">
                  <svg className="h-3.5 w-3.5 shrink-0 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>تاریخ شروع</span>
                </div>
                <div className="mt-1.5 text-xs font-extrabold leading-5 text-ink">
                  {details.startDate || 'در حال تکمیل ظرفیت'}
                </div>
              </div>

              <div className="border-l border-line/70 p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-mute">
                  <svg className="h-3.5 w-3.5 shrink-0 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>زمان برگزاری</span>
                </div>
                <div className="mt-1.5 text-xs font-extrabold leading-5 text-ink">
                  {details.schedule || 'هماهنگی با گروه دوره'}
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-mute">
                  <svg className="h-3.5 w-3.5 shrink-0 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  <span>شهریه دوره</span>
                </div>
                <div className="mt-1.5 text-xs font-extrabold leading-5 text-ink">
                  {details.price || 'استعلام در مشاوره'}
                </div>
              </div>
            </div>

            {/* Certificate Strip */}
            <a
              href="#certificate"
              className="group flex items-center justify-between gap-3 border-t border-line/70 bg-paper/60 px-4 py-3 transition-colors hover:bg-brand/[0.04]"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gold/15 text-xs font-black text-gold">
                  ✓
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold text-ink-mute">گواهینامه پایان دوره</span>
                  <span className="block truncate text-xs font-extrabold text-brand group-hover:underline">
                    {details.certificateTitle}
                  </span>
                </span>
              </span>
              <span aria-hidden className="shrink-0 text-xs text-brand/60 transition-transform group-hover:-translate-x-0.5">
                ←
              </span>
            </a>

            {/* Actions & Direct Phone Footer */}
            <div className="space-y-3 border-t border-line bg-white p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href="#register"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-brand px-3 text-xs font-bold text-white shadow-card transition-all hover:bg-brand-500 hover:shadow-lift"
                >
                  پیش‌ثبت‌نام و مشاوره
                </a>
                <Link
                  href={`/register/?course=${encodeURIComponent(course.id)}`}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-brand/25 bg-paper px-3 text-xs font-bold text-brand transition-colors hover:border-brand hover:bg-brand/5"
                >
                  ثبت‌نام مستقیم
                </Link>
              </div>

              {(site.phone || site.phone2) && (
                <div className="flex items-center justify-center gap-2 rounded-xl bg-paper px-3 py-2 text-xs">
                  <svg className="h-3.5 w-3.5 shrink-0 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span className="font-semibold text-ink-mute">مشاوره:</span>
                  <span className="font-black text-brand">
                    <PhoneLinks numbers={[String(site.phone ?? ''), String(site.phone2 ?? '')]} />
                  </span>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* ================= ROW 2: EXPANDABLE / COLLAPSIBLE SYLLABUS CARDS ================= */}
      {details.syllabus.length > 0 && (
        <section id="syllabus" className="scroll-mt-36 py-4 sm:py-6">
          <div className="container-x">
            <CourseSyllabusAccordion modules={details.syllabus} sessionsCount={course.sessions} />
          </div>
        </section>
      )}

      {/* ================= ROW 3: COLLAPSIBLE SIDE-BY-SIDE AUDIENCE ⇄ GOALS ================= */}
      <section id="audience" className="scroll-mt-36 py-4 sm:py-6">
        <div className="container-x grid items-start gap-5 lg:grid-cols-2">
          {/* Right Collapsible Card: Target Audience */}
          <details
            open
            className="group overflow-hidden rounded-3xl border border-line/90 bg-white shadow-card"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 border-b border-transparent px-6 py-4 transition-colors group-open:border-line/80 group-open:bg-paper/60 [&::-webkit-details-marker]:hidden">
              <div className="flex items-center gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                <div>
                  <p className="text-[11px] font-bold text-brand">مناسب برای چه کسانی؟</p>
                  <h2 className="text-base font-black text-ink sm:text-lg">مخاطبین دوره</h2>
                </div>
              </div>
              <span
                aria-hidden
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink-mute transition-all duration-200 group-open:rotate-180 group-open:border-brand/25 group-open:bg-brand/10 group-open:text-brand"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            </summary>
            <ul className="divide-y divide-line/60 px-6 py-2">
              {details.audiences.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 py-3 text-sm leading-7 text-ink-soft"
                >
                  <span className="mt-1.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/10 text-brand">
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.8" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </details>

          {/* Left Collapsible Card: Goals & Outcomes */}
          <details
            id="goals"
            open
            className="group scroll-mt-36 overflow-hidden rounded-3xl border border-line/90 bg-white shadow-card"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 border-b border-transparent px-6 py-4 transition-colors group-open:border-line/80 group-open:bg-paper/60 [&::-webkit-details-marker]:hidden">
              <div className="flex items-center gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                <div>
                  <p className="text-[11px] font-bold text-gold">دستاوردهای آموزشی</p>
                  <h2 className="text-base font-black text-ink sm:text-lg">اهداف دوره</h2>
                </div>
              </div>
              <span
                aria-hidden
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink-mute transition-all duration-200 group-open:rotate-180 group-open:border-gold/40 group-open:bg-gold/15 group-open:text-gold"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            </summary>
            <ul className="divide-y divide-line/60 px-6 py-2">
              {details.goals.map((goal, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 py-3 text-sm leading-7 text-ink-soft"
                >
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-gold/15 font-mono text-[11px] font-black text-ink">
                    {fa(String(i + 1).padStart(2, '0'))}
                  </span>
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </section>

      {/* ================= ROW 4: CERTIFICATE ⇄ INSTRUCTOR ================= */}
      <section id="certificate" className="scroll-mt-36 py-4 sm:py-6">
        <div className={`container-x grid items-stretch gap-5 ${instructor ? 'lg:grid-cols-2' : ''}`}>
          {/* Certificate Card */}
          <div className="relative overflow-hidden rounded-3xl border border-line/90 bg-white p-6 shadow-card sm:p-7">
            <span className="absolute inset-x-0 top-0 h-0.5 bg-gold/70" aria-hidden />
            <div className={details.certificateImage ? 'grid items-center gap-5 sm:grid-cols-[1fr_10rem]' : ''}>
              <div>
                <p className="eyebrow">گواهینامه پایان دوره</p>
                <h2 className="mt-2 text-lg font-black text-ink">
                  {details.certificateTitle}
                </h2>
                <p className="mt-2.5 text-sm leading-7 text-ink-soft">
                  {details.certificateText}
                </p>
              </div>
              {details.certificateImage && (
                <div className="overflow-hidden rounded-2xl border border-line bg-paper p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={details.certificateImage}
                    alt={`نمونه ${details.certificateTitle}`}
                    className="aspect-[4/3] w-full rounded-xl object-cover"
                    loading="lazy"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Instructor Card (when linked) */}
          {instructor && (
            <div
              id="instructor"
              className="relative scroll-mt-36 overflow-hidden rounded-3xl border border-line/90 bg-white p-6 shadow-card sm:p-7"
            >
              <span className="absolute inset-x-0 top-0 h-0.5 bg-brand/70" aria-hidden />
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {instructor.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={instructor.photo}
                    alt={instructor.name}
                    className="h-16 w-16 shrink-0 rounded-full border border-gold/40 object-cover object-top"
                  />
                ) : (
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-gold/40 bg-brand text-lg font-black text-white">
                    {instructor.name.trim().charAt(0)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="eyebrow">مدرس دوره</p>
                  <h2 className="mt-1.5 text-lg font-extrabold text-ink">{instructor.name}</h2>
                  {instructor.role && (
                    <p className="mt-0.5 text-right text-xs font-bold text-brand">
                      {instructor.role}
                    </p>
                  )}
                  {instructor.bio && (
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-7 text-ink-soft">
                      {instructor.bio}
                    </p>
                  )}
                  <Link
                    href={`/team/${encodeURIComponent(instructor.slug)}/`}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
                  >
                    مشاهده کامل رزومه ←
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= ROW 5: FLOATING ROUNDED PRE-REGISTRATION BANNER ================= */}
      <section id="register" className="scroll-mt-24 py-6 sm:py-8">
        <div className="container-x">
          <div className="navy-stage relative overflow-hidden rounded-3xl p-6 text-white shadow-lift sm:p-9 lg:p-10">
            <div className="navy-grid absolute inset-0" aria-hidden />
            <div className="relative grid items-center gap-8 lg:grid-cols-2">
              <Reveal>
                <div>
                  <p className="eyebrow-light flex items-center gap-3">
                    مشاوره و پیش‌ثبت‌نام دوره
                    <span className="h-px w-10 bg-gold/50" />
                  </p>
                  <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">
                    {course.title}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-8 text-white/75 sm:text-base">
                    فرم روبه‌رو را تکمیل کنید تا کارشناسان آموزش آکادمی ریتیل ایران برای ارائه جزئیات کامل،
                    شهریه، تقویم برگزاری و نهایی‌سازی ثبت‌نام با شما تماس بگیرند.
                  </p>
                  {(site.phone || site.phone2) && (
                    <div className="mt-5 w-fit rounded-full border border-gold/40 bg-gold/10 px-5 py-2.5 text-base font-black text-gold-soft">
                      <PhoneLinks numbers={[String(site.phone ?? ''), String(site.phone2 ?? '')]} />
                    </div>
                  )}
                </div>
              </Reveal>

              <Reveal>
                <div className="rounded-2xl bg-white p-6 text-ink shadow-lift sm:p-7">
                  <h3 className="mb-4 text-lg font-extrabold text-ink">فرم مشاوره و پیش‌ثبت‌نام</h3>
                  <LeadForm
                    subject={`مشاوره و پیش‌ثبت‌نام دوره — ${course.title}`}
                    cta="ثبت درخواست مشاوره و ثبت‌نام"
                    email={String(site.email ?? '')}
                    fields={['name', 'phone', 'company', 'note']}
                    labels={{ company: 'فروشگاه یا سازمان (اختیاری)', note: 'سؤال یا توضیح (اختیاری)' }}
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ROW 6: OTHER STANDARD COURSES ================= */}
      {others.length > 0 && (
        <section className="pb-10 pt-4 sm:pb-12">
          <div className="container-x">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">ادامه مسیر یادگیری</p>
                <h2 className="mt-2 text-xl font-black text-ink sm:text-2xl">
                  سایر دوره‌های استاندارد آکادمی
                </h2>
              </div>
              <Link href="/programs/standard/" className="btn-secondary !py-2 text-xs">
                همه دوره‌های استاندارد ←
              </Link>
            </div>

            <div className="mt-5 grid auto-rows-fr gap-4 md:grid-cols-3">
              {others.map((other) => (
                <Link
                  key={other.id}
                  href={`/programs/${encodeURIComponent(other.id)}/`}
                  className="flex flex-col rounded-3xl border border-line/90 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/50 hover:shadow-lift"
                >
                  <span className="w-fit rounded-full border border-brand/10 bg-brand/5 px-2.5 py-0.5 text-[10px] font-bold text-brand-600">
                    {other.audience}
                  </span>
                  <h3 className="mt-3 text-base font-extrabold leading-7 text-ink">{other.title}</h3>
                  <p className="mt-1.5 flex-1 text-right text-xs font-semibold text-ink-mute">
                    {fa(other.sessions)} مبحث · {fa(other.hours)} ساعت
                  </p>
                  <span className="mt-3 text-xs font-bold text-brand">توضیحات بیشتر ←</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
