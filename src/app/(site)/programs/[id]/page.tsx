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
  const others = getVisibleCourses()
    .filter((c) => c.model === course.model && c.id !== course.id)
    .slice(0, 3);

  const aboutParagraphs = details.about
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const navLinks = [
    { href: '#about', label: 'درباره دوره' },
    { href: '#at-a-glance', label: 'مشخصات دوره' },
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

  const glanceRows: { label: string; value: string; href?: string }[] = [
    {
      label: 'مدت دوره',
      value:
        course.hours > 0
          ? `${fa(course.hours)} ساعت (${fa(course.sessions)} مبحث)`
          : `${fa(course.sessions)} مبحث`,
    },
    { label: 'نحوه اجرا', value: details.format },
    { label: 'تاریخ شروع', value: details.startDate || 'در حال تکمیل ظرفیت' },
    { label: 'زمان برگزاری', value: details.schedule || 'هماهنگی با گروه دوره' },
    { label: 'شهریه دوره', value: details.price || 'استعلام در مشاوره' },
    { label: 'گواهینامه', value: details.certificateTitle, href: '#certificate' },
  ];

  const journeySteps = [
    { num: '۰۱', title: 'آموزش استاندارد' },
    { num: '۰۲', title: 'تمرین و ابزار عملی' },
    { num: '۰۳', title: 'ارزیابی و گواهینامه' },
  ];

  return (
    <>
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

      {/* ================= COMPACT EXECUTIVE HERO ================= */}
      <header className="navy-stage relative overflow-hidden text-white">
        <div className="navy-grid absolute inset-0" aria-hidden />
        <div className="container-x relative pb-6 pt-[calc(var(--nav-h)+1rem)] sm:pb-7">
          <nav aria-label="مسیر" className="flex flex-wrap items-center gap-2 text-xs text-white/55">
            <Link href="/" className="transition-colors hover:text-gold-soft">
              خانه
            </Link>
            <span className="text-gold/60">←</span>
            <Link href="/programs/standard/" className="transition-colors hover:text-gold-soft">
              دوره‌های استاندارد
            </Link>
          </nav>

          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <h1 className="text-balance text-xl font-black leading-[1.45] text-white sm:text-2xl lg:text-3xl">
                {course.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/70">
                <span>{fa(course.hours)} ساعت · {fa(course.sessions)} مبحث</span>
                <span className="text-gold/60">•</span>
                <span>{details.format}</span>
                {course.audience && (
                  <>
                    <span className="text-gold/60">•</span>
                    <span>{course.audience}</span>
                  </>
                )}
              </div>
            </div>

            <a
              href="#register"
              className="btn-gold w-fit shrink-0 !px-6 !py-2.5 text-xs sm:text-sm"
            >
              مشاوره و ثبت‌نام ←
            </a>
          </div>
        </div>
      </header>

      {/* ================= STICKY SECTION NAV ================= */}
      <nav
        aria-label="بخش‌های صفحه دوره"
        className="sticky top-[var(--nav-h)] z-20 border-b border-line bg-white/95 backdrop-blur-md"
      >
        <div className="container-x flex items-center gap-1 overflow-x-auto py-2 text-xs font-bold [scrollbar-width:none] sm:gap-2 [&::-webkit-scrollbar]:hidden">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-full px-3 py-1.5 text-ink-soft transition-colors hover:bg-brand/5 hover:text-brand"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* ================= ROW 1: ABOUT (RIGHT) ⇄ AT-A-GLANCE (LEFT) ================= */}
      <section id="about" className="scroll-mt-36 bg-white py-8 sm:py-10">
        <div className="container-x grid items-start gap-8 lg:grid-cols-[1.35fr_1fr]">
          {/* Right: Clean editorial About text + subtle 3-step arrow bar */}
          <div className="min-w-0">
            <p className="eyebrow">معرفی دوره</p>
            <h2 className="mt-2 text-xl font-black text-ink sm:text-2xl">درباره دوره</h2>

            <div className="mt-4 space-y-3.5 text-sm leading-8 text-ink-soft sm:text-[15px]">
              {aboutParagraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {/* Clean minimal 3-step progression with arrows */}
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5 text-xs font-bold text-ink sm:gap-3">
              {journeySteps.map((step, idx) => (
                <div key={step.num} className="flex items-center gap-2 sm:gap-3">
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

          {/* Left: Clean hairline At-a-Glance Card */}
          <aside
            id="at-a-glance"
            className="order-first scroll-mt-36 overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:order-none"
          >
            <div className="flex items-center justify-between border-b border-line bg-paper px-5 py-3.5">
              <h2 className="text-sm font-black text-ink">دوره در یک نگاه</h2>
              <span className="rounded-full bg-brand/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand">
                Retail PRO
              </span>
            </div>

            <dl className="divide-y divide-line/70 px-5 text-xs">
              {glanceRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 py-3">
                  <dt className="shrink-0 font-semibold text-ink-mute">{row.label}</dt>
                  <dd className="text-left font-bold text-ink">
                    {row.href ? (
                      <a href={row.href} className="text-brand hover:underline">
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="space-y-2.5 border-t border-line bg-paper/70 px-5 py-4">
              {(site.phone || site.phone2) && (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink-mute">مشاوره تلفنی:</span>
                  <span className="font-black text-brand">
                    <PhoneLinks numbers={[String(site.phone ?? ''), String(site.phone2 ?? '')]} />
                  </span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <a href="#register" className="btn-gold !px-3 !py-2 text-center text-xs">
                  پیش‌ثبت‌نام
                </a>
                <Link
                  href={`/register/?course=${encodeURIComponent(course.id)}`}
                  className="btn-secondary !px-3 !py-2 text-center text-xs"
                >
                  ثبت‌نام مستقیم
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ================= ROW 2: EXPANDABLE / COLLAPSIBLE SYLLABUS CARDS ================= */}
      {details.syllabus.length > 0 && (
        <section id="syllabus" className="scroll-mt-36 border-y border-line bg-paper-soft py-8 sm:py-10">
          <div className="container-x">
            <CourseSyllabusAccordion modules={details.syllabus} sessionsCount={course.sessions} />
          </div>
        </section>
      )}

      {/* ================= ROW 3: COLLAPSIBLE SIDE-BY-SIDE AUDIENCE ⇄ GOALS ================= */}
      <section id="audience" className="scroll-mt-36 bg-white py-8 sm:py-10">
        <div className="container-x grid items-start gap-5 lg:grid-cols-2">
          {/* Right Collapsible Card: Target Audience */}
          <details
            open
            className="group overflow-hidden rounded-2xl border border-line bg-white shadow-card"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 border-b border-transparent px-6 py-4 transition-colors group-open:border-line group-open:bg-paper/60 [&::-webkit-details-marker]:hidden">
              <div>
                <p className="text-[11px] font-bold text-brand">مناسب برای چه کسانی؟</p>
                <h2 className="mt-0.5 text-lg font-black text-ink">مخاطبین دوره</h2>
              </div>
              <span
                aria-hidden
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-paper text-xs text-ink-mute transition-transform duration-200 group-open:rotate-180 group-open:border-brand/30 group-open:bg-brand/5 group-open:text-brand"
              >
                ▾
              </span>
            </summary>
            <ul className="divide-y divide-line/60 px-6 py-2">
              {details.audiences.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 py-3 text-sm leading-7 text-ink-soft"
                >
                  <span className="mt-1 shrink-0 text-xs font-black text-brand">←</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </details>

          {/* Left Collapsible Card: Goals & Outcomes */}
          <details
            id="goals"
            open
            className="group scroll-mt-36 overflow-hidden rounded-2xl border border-line bg-white shadow-card"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 border-b border-transparent px-6 py-4 transition-colors group-open:border-line group-open:bg-paper/60 [&::-webkit-details-marker]:hidden">
              <div>
                <p className="text-[11px] font-bold text-gold">دستاوردهای آموزشی</p>
                <h2 className="mt-0.5 text-lg font-black text-ink">اهداف دوره</h2>
              </div>
              <span
                aria-hidden
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-paper text-xs text-ink-mute transition-transform duration-200 group-open:rotate-180 group-open:border-gold/50 group-open:bg-gold/10 group-open:text-gold"
              >
                ▾
              </span>
            </summary>
            <ul className="divide-y divide-line/60 px-6 py-2">
              {details.goals.map((goal, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 py-3 text-sm leading-7 text-ink-soft"
                >
                  <span className="mt-0.5 shrink-0 font-mono text-xs font-black text-gold">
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
      <section id="certificate" className="scroll-mt-36 border-t border-line bg-paper-soft py-8 sm:py-10">
        <div className={`container-x grid items-stretch gap-5 ${instructor ? 'lg:grid-cols-2' : ''}`}>
          {/* Certificate Card */}
          <div className="relative overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card">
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
                <div className="overflow-hidden rounded-xl border border-line bg-paper p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={details.certificateImage}
                    alt={`نمونه ${details.certificateTitle}`}
                    className="aspect-[4/3] w-full rounded-lg object-cover"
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
              className="relative scroll-mt-36 overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card"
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

      {/* ================= ROW 5: PRE-REGISTRATION & CONSULTATION FORM ================= */}
      <section id="register" className="navy-stage relative scroll-mt-24 overflow-hidden py-10 text-white sm:py-12">
        <div className="navy-grid absolute inset-0" aria-hidden />
        <div className="container-x relative grid items-center gap-8 lg:grid-cols-2">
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
      </section>

      {/* ================= ROW 6: OTHER STANDARD COURSES ================= */}
      {others.length > 0 && (
        <section className="section border-t border-line bg-white">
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
                  className="card flex flex-col p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/50 hover:shadow-lift"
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
    </>
  );
}
