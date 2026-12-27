import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Reveal } from '@/components/Reveal';
import { LeadForm } from '@/components/LeadForm';
import { PhoneLinks } from '@/components/PhoneLinks';
import { JsonLd } from '@/components/JsonLd';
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

  const heroSummary = course.blurb
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join(' ');

  const navLinks = [
    { href: '#about', label: 'درباره دوره' },
    { href: '#at-a-glance', label: 'دوره در یک نگاه' },
    ...(details.syllabus.length > 0 ? [{ href: '#syllabus', label: 'سرفصل‌های دوره' }] : []),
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

  const glanceCards: { label: string; value: string; href?: string }[] = [
    {
      label: 'مدت دوره',
      value:
        course.hours > 0
          ? `${fa(course.hours)} ساعت · ${fa(course.sessions)} مبحث`
          : `${fa(course.sessions)} مبحث`,
    },
    {
      label: 'نحوه اجرا',
      value: details.format,
    },
    {
      label: 'تاریخ شروع',
      value: details.startDate || 'در حال تکمیل ظرفیت',
    },
    {
      label: 'زمان برگزاری',
      value: details.schedule || 'هماهنگی با گروه دوره',
    },
    {
      label: 'شهریه دوره',
      value: details.price || 'استعلام در مشاوره',
    },
    {
      label: 'گواهینامه',
      value: details.certificateTitle,
      href: '#certificate',
    },
  ];

  const journeySteps = [
    { num: '۰۱', title: 'آموزش کاربردی', sub: 'سرفصل‌های استاندارد ریتیل' },
    { num: '۰۲', title: 'تمرین و ابزار', sub: 'کار روی موردکاوی واقعی' },
    { num: '۰۳', title: 'ارزیابی و مدرک', sub: 'گواهینامه معتبر آکادمی' },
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

      {/* ================= HERO / MASTHEAD ================= */}
      <header className="navy-stage relative overflow-hidden text-white">
        <div className="navy-grid absolute inset-0" aria-hidden />
        <div className="container-x relative pb-7 pt-[calc(var(--nav-h)+1.25rem)] sm:pb-9">
          <nav aria-label="مسیر" className="eyebrow-light flex flex-wrap items-center gap-2 text-xs">
            <Link href="/" className="text-white/55 transition-colors hover:text-gold-soft">
              خانه
            </Link>
            <span className="text-gold/60">←</span>
            <Link href="/programs/" className="text-white/55 transition-colors hover:text-gold-soft">
              برنامه‌های آموزشی
            </Link>
            {course.model === 'standard' && (
              <>
                <span className="text-gold/60">←</span>
                <Link href="/programs/standard/" className="text-white/55 transition-colors hover:text-gold-soft">
                  دوره‌های استاندارد
                </Link>
              </>
            )}
          </nav>

          <div className="mt-4 grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {details.badge && (
                  <span className="rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-[11px] font-bold text-gold-soft">
                    {details.badge}
                  </span>
                )}
                {course.audience && (
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85">
                    مخاطب: {course.audience}
                  </span>
                )}
              </div>

              <h1 className="mt-3.5 max-w-3xl text-balance text-2xl font-black leading-[1.45] text-white sm:text-3xl lg:text-4xl">
                {course.title}
              </h1>

              {heroSummary && (
                <p className="mt-2.5 max-w-2xl text-right text-sm leading-7 text-white/75 sm:text-base">
                  {heroSummary}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a href="#register" className="btn-gold !px-6 !py-2.5 text-xs sm:text-sm">
                مشاوره و پیش‌ثبت‌نام
                <span aria-hidden>←</span>
              </a>
              {details.syllabus.length > 0 && (
                <a href="#syllabus" className="btn-ghost-light !px-5 !py-2.5 text-xs sm:text-sm">
                  سرفصل‌های دوره
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ================= STICKY SECTION NAV ================= */}
      <nav
        aria-label="بخش‌های صفحه دوره"
        className="sticky top-[var(--nav-h)] z-20 border-b border-line bg-white/95 backdrop-blur-md"
      >
        <div className="container-x flex items-center gap-1 overflow-x-auto py-2.5 text-xs font-bold [scrollbar-width:none] sm:gap-2 sm:text-[13px] [&::-webkit-scrollbar]:hidden">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-full px-3.5 py-1.5 text-ink-soft transition-colors hover:bg-brand/5 hover:text-brand"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* ================= ROW 1: ABOUT (RIGHT) ⇄ AT-A-GLANCE (LEFT) ================= */}
      <section id="about" className="scroll-mt-36 bg-white py-8 sm:py-10">
        <div className="container-x grid items-stretch gap-6 lg:grid-cols-12">
          {/* Right: About Course + 3-Step Visual Arrow Flow */}
          <div className="flex flex-col justify-between rounded-2xl border border-line bg-paper/60 p-6 sm:p-7 lg:col-span-7">
            <div>
              <p className="eyebrow">معرفی دوره</p>
              <h2 className="mt-2 text-xl font-black text-ink sm:text-2xl">درباره دوره</h2>
              <div className="mt-4 space-y-3 text-sm leading-8 text-ink-soft sm:text-[15px]">
                {aboutParagraphs.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* 3-step horizontal flow with arrows */}
            <div className="mt-6 grid gap-2.5 border-t border-line/80 pt-5 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center">
              {journeySteps.map((step, idx) => (
                <div key={step.num} className="contents">
                  <div className="rounded-xl border border-line bg-white px-3.5 py-3 shadow-card">
                    <span className="font-mono text-xs font-black text-gold">{step.num}</span>
                    <div className="mt-0.5 text-xs font-extrabold text-ink">{step.title}</div>
                    <div className="mt-0.5 text-[11px] text-ink-mute">{step.sub}</div>
                  </div>
                  {idx < journeySteps.length - 1 && (
                    <span
                      aria-hidden
                      className="hidden text-center text-base font-black text-gold sm:block"
                    >
                      ←
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Left: At-a-Glance Structured Box Grid */}
          <aside
            id="at-a-glance"
            className="order-first flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-lift scroll-mt-36 lg:order-none lg:col-span-5"
          >
            <div className="navy-stage relative px-5 py-4 text-white">
              <div className="navy-grid absolute inset-0" aria-hidden />
              <div className="relative flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-white">دوره در یک نگاه</h2>
                <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-soft">
                  Retail PRO
                </span>
              </div>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-2.5 p-4 sm:p-5">
              {glanceCards.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col justify-between rounded-xl border border-line bg-paper/70 p-3"
                >
                  <span className="text-[11px] font-semibold text-ink-mute">{item.label}</span>
                  <span className="mt-1 text-xs font-extrabold leading-5 text-ink">
                    {item.href ? (
                      <a href={item.href} className="text-brand hover:underline">
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 border-t border-line bg-paper/80 px-4 py-4 sm:px-5">
              {(site.phone || site.phone2) && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-xs">
                  <span className="font-semibold text-ink-mute">مشاوره تلفنی:</span>
                  <span className="font-black text-brand">
                    <PhoneLinks numbers={[String(site.phone ?? ''), String(site.phone2 ?? '')]} />
                  </span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <a href="#register" className="btn-gold !px-3 !py-2.5 text-center text-xs">
                  پیش‌ثبت‌نام
                </a>
                <Link
                  href={`/register/?course=${encodeURIComponent(course.id)}`}
                  className="btn-secondary !px-3 !py-2.5 text-center text-xs"
                >
                  ثبت‌نام مستقیم
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ================= ROW 2: SYLLABUS IN 2-COLUMN SIDE-BY-SIDE CARDS ================= */}
      {details.syllabus.length > 0 && (
        <section id="syllabus" className="scroll-mt-36 border-y border-line bg-paper-soft py-8 sm:py-10">
          <div className="container-x">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">نقشه آموزشی</p>
                  <h2 className="mt-2 text-xl font-black text-ink sm:text-2xl">سرفصل‌های دوره</h2>
                </div>
                <span className="rounded-full border border-brand/15 bg-white px-3.5 py-1 text-xs font-bold text-brand shadow-card">
                  {fa(details.syllabus.length)} فصل اصلی · {fa(course.sessions)} مبحث
                </span>
              </div>
            </Reveal>

            <div className="mt-6 grid auto-rows-fr gap-4 md:grid-cols-2">
              {details.syllabus.map((mod, idx) => (
                <Reveal key={`${mod.title}-${idx}`} delay={idx * 0.04} className="h-full">
                  <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-all duration-300 hover:border-brand/30 hover:shadow-lift">
                    <div className="flex items-center gap-3 border-b border-line/80 bg-paper/60 px-5 py-3.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand text-xs font-black text-white">
                        {fa(String(idx + 1).padStart(2, '0'))}
                      </span>
                      <h3 className="text-sm font-extrabold leading-6 text-ink sm:text-base">
                        {mod.title}
                      </h3>
                    </div>
                    {mod.items.length > 0 && (
                      <ul className="flex-1 space-y-2.5 p-5">
                        {mod.items.map((item, j) => (
                          <li
                            key={j}
                            className="flex items-start gap-2.5 text-sm leading-7 text-ink-soft"
                          >
                            <span className="mt-1 shrink-0 text-xs font-black text-gold">←</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= ROW 3: AUDIENCE (RIGHT) ⇄ GOALS (LEFT) SIDE-BY-SIDE ================= */}
      <section id="audience" className="scroll-mt-36 bg-white py-8 sm:py-10">
        <div className="container-x grid items-stretch gap-6 lg:grid-cols-2">
          {/* Right Box: Target Audience */}
          <Reveal className="h-full">
            <div className="flex h-full flex-col rounded-2xl border border-line bg-paper/70 p-6 sm:p-7">
              <p className="eyebrow">مناسب برای چه کسانی؟</p>
              <h2 className="mt-2 text-xl font-black text-ink sm:text-2xl">مخاطبین دوره</h2>
              <ul className="mt-5 flex-1 space-y-3">
                {details.audiences.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm leading-7 text-ink-soft shadow-card"
                  >
                    <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/10 text-[11px] font-black text-brand">
                      ←
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Left Box: Learning Goals & Outcomes */}
          <Reveal delay={0.08} className="h-full">
            <div id="goals" className="flex h-full scroll-mt-36 flex-col rounded-2xl border border-brand/20 bg-white p-6 shadow-card sm:p-7">
              <p className="eyebrow">دستاوردهای شما در پایان دوره</p>
              <h2 className="mt-2 text-xl font-black text-ink sm:text-2xl">اهداف دوره</h2>
              <ul className="mt-5 flex-1 space-y-3">
                {details.goals.map((goal, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl border border-gold/25 bg-gold/[0.05] px-4 py-3 text-sm leading-7 text-ink-soft"
                  >
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-gold/20 font-mono text-xs font-black text-ink">
                      {fa(String(i + 1).padStart(2, '0'))}
                    </span>
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= ROW 4: CERTIFICATE (RIGHT) ⇄ INSTRUCTOR (LEFT) ================= */}
      <section id="certificate" className="scroll-mt-36 border-t border-line bg-paper-soft py-8 sm:py-10">
        <div className={`container-x grid items-stretch gap-6 ${instructor ? 'lg:grid-cols-2' : ''}`}>
          {/* Certificate Box */}
          <Reveal className="h-full">
            <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-gold/40 bg-white p-6 shadow-card sm:p-7">
              <div className={details.certificateImage ? 'grid items-center gap-5 sm:grid-cols-[1fr_11rem]' : ''}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/15 text-sm font-black text-gold">
                      ✓
                    </span>
                    <p className="eyebrow">گواهینامه پایان دوره</p>
                  </div>
                  <h2 className="mt-3 text-lg font-black text-ink sm:text-xl">
                    {details.certificateTitle}
                  </h2>
                  <p className="mt-2.5 text-sm leading-7 text-ink-soft">
                    {details.certificateText}
                  </p>
                </div>
                {details.certificateImage && (
                  <div className="overflow-hidden rounded-xl border border-line bg-paper p-2">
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
          </Reveal>

          {/* Instructor Box (when linked) */}
          {instructor && (
            <Reveal delay={0.08} className="h-full">
              <div
                id="instructor"
                className="flex h-full scroll-mt-36 flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-card sm:p-7"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {instructor.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={instructor.photo}
                      alt={instructor.name}
                      className="h-20 w-20 shrink-0 rounded-2xl border border-gold/40 object-cover object-top shadow-card"
                    />
                  ) : (
                    <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl border border-gold/40 bg-brand text-xl font-black text-white">
                      {instructor.name.trim().charAt(0)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow">مدرس دوره</p>
                    <h2 className="mt-1.5 text-lg font-extrabold text-ink">{instructor.name}</h2>
                    {instructor.role && (
                      <p className="mt-0.5 text-right text-xs font-bold text-brand sm:text-sm">
                        {instructor.role}
                      </p>
                    )}
                    {instructor.bio && (
                      <p className="mt-2.5 line-clamp-3 whitespace-pre-line text-sm leading-7 text-ink-soft">
                        {instructor.bio}
                      </p>
                    )}
                    <Link
                      href={`/team/${encodeURIComponent(instructor.slug)}/`}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
                    >
                      مشاهده کامل رزومه ←
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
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
            <div className="rounded-3xl bg-white p-6 text-ink shadow-lift sm:p-7">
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
