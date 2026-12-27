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
    { href: '#audience', label: 'مخاطبین دوره' },
    { href: '#goals', label: 'اهداف دوره' },
    { href: '#certificate', label: 'گواهینامه' },
    ...(instructor ? [{ href: '#instructor', label: 'مدرس دوره' }] : []),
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

  const glanceRows: { label: string; value: string; href?: string; note?: string }[] = [
    {
      label: 'مدت دوره',
      value:
        course.hours > 0
          ? `${fa(course.hours)} ساعت (${fa(course.sessions)} مبحث)`
          : `${fa(course.sessions)} مبحث`,
    },
    {
      label: 'گواهینامه',
      value: details.certificateTitle,
      href: '#certificate',
      note: 'مشاهده جزئیات',
    },
    {
      label: 'شهریه دوره',
      value: details.price || 'استعلام در جلسه مشاوره',
    },
    {
      label: 'تاریخ شروع',
      value: details.startDate || 'در حال تکمیل ظرفیت',
    },
    {
      label: 'زمان برگزاری',
      value: details.schedule || 'هماهنگی با ثبت‌نام‌کنندگان',
    },
    {
      label: 'نحوه اجرا',
      value: details.format,
    },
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
        <div className="container-x relative pb-8 pt-[calc(var(--nav-h)+1.25rem)] sm:pb-10">
          <nav aria-label="مسیر" className="eyebrow-light flex flex-wrap items-center gap-2.5 text-xs">
            <Link href="/" className="text-white/55 transition-colors hover:text-gold-soft">
              خانه
            </Link>
            <span className="h-px w-6 bg-gold/50" />
            <Link href="/programs/" className="text-white/55 transition-colors hover:text-gold-soft">
              برنامه‌های آموزشی
            </Link>
            {course.model === 'standard' && (
              <>
                <span className="h-px w-6 bg-gold/50" />
                <Link href="/programs/standard/" className="text-white/55 transition-colors hover:text-gold-soft">
                  دوره‌های استاندارد
                </Link>
              </>
            )}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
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

          <h1 className="mt-4 max-w-3xl text-balance text-2xl font-black leading-[1.5] text-white sm:text-3xl lg:text-4xl">
            {course.title}
          </h1>

          {heroSummary && (
            <p className="mt-3 max-w-2xl text-right text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
              {heroSummary}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href="#register" className="btn-gold !px-6 !py-2.5 text-xs sm:text-sm">
              مشاوره و پیش‌ثبت‌نام
            </a>
            {details.syllabus.length > 0 && (
              <a href="#syllabus" className="btn-ghost-light !px-6 !py-2.5 text-xs sm:text-sm">
                مشاهده سرفصل‌های دوره
              </a>
            )}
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

      {/* ================= MAIN CONTENT + STICKY AT-A-GLANCE ================= */}
      <div className="bg-white py-8 sm:py-10">
        <div className="container-x grid items-start gap-8 lg:grid-cols-[1fr_21rem]">
          {/* ---------- RIGHT COLUMN: EDITORIAL COURSE SECTIONS ---------- */}
          <div className="min-w-0 space-y-10">
            {/* 1. About Course */}
            <section id="about" className="scroll-mt-36">
              <Reveal>
                <p className="eyebrow">معرفی کامل</p>
                <h2 className="mt-2.5 text-xl font-black text-ink sm:text-2xl">درباره دوره</h2>
                <div className="mt-4 space-y-3.5 text-sm leading-8 text-ink-soft sm:text-[15px]">
                  {aboutParagraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </Reveal>
            </section>

            {/* 2. Syllabus */}
            {details.syllabus.length > 0 && (
              <section id="syllabus" className="scroll-mt-36 border-t border-line pt-8">
                <Reveal>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="eyebrow">برنامه آموزشی</p>
                      <h2 className="mt-2.5 text-xl font-black text-ink sm:text-2xl">سرفصل‌های دوره</h2>
                    </div>
                    <span className="rounded-full bg-brand/5 px-3 py-1 text-xs font-bold text-brand">
                      {fa(details.syllabus.length)} سرفصل اصلی
                    </span>
                  </div>
                </Reveal>

                <div className="mt-5 space-y-3">
                  {details.syllabus.map((mod, idx) => (
                    <Reveal key={`${mod.title}-${idx}`} delay={idx * 0.04}>
                      <details
                        open={idx === 0}
                        className="group overflow-hidden rounded-2xl border border-line bg-paper/70 transition-colors open:border-brand/25 open:bg-white open:shadow-card"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                          <span className="flex items-center gap-3 text-sm sm:text-base">
                            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand text-[11px] font-black text-white">
                              {fa(String(idx + 1).padStart(2, '0'))}
                            </span>
                            <span>{mod.title}</span>
                          </span>
                          <span
                            aria-hidden
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-white text-xs text-brand transition-transform duration-300 group-open:rotate-180"
                          >
                            ▾
                          </span>
                        </summary>
                        {mod.items.length > 0 && (
                          <ul className="space-y-2 border-t border-line/80 px-5 py-4">
                            {mod.items.map((item, j) => (
                              <li
                                key={j}
                                className="flex items-start gap-2.5 text-sm leading-7 text-ink-soft"
                              >
                                <span className="mt-1.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gold/15 text-[10px] font-black text-gold">
                                  ✓
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </details>
                    </Reveal>
                  ))}
                </div>
              </section>
            )}

            {/* 3. Target Audience */}
            <section id="audience" className="scroll-mt-36 border-t border-line pt-8">
              <Reveal>
                <p className="eyebrow">این دوره برای چه کسانی مناسب است؟</p>
                <h2 className="mt-2.5 text-xl font-black text-ink sm:text-2xl">مخاطبین دوره</h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {details.audiences.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 rounded-2xl border border-line bg-paper p-4 text-sm leading-7 text-ink-soft"
                    >
                      <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-brand/20 bg-brand/5 text-[11px] font-black text-brand">
                        ✓
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </section>

            {/* 4. Goals & Outcomes */}
            <section id="goals" className="scroll-mt-36 border-t border-line pt-8">
              <Reveal>
                <p className="eyebrow">دستاوردهای آموزشی</p>
                <h2 className="mt-2.5 text-xl font-black text-ink sm:text-2xl">اهداف دوره</h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {details.goals.map((goal, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3.5 rounded-2xl border border-line bg-white p-4 shadow-card"
                    >
                      <span className="mt-0.5 font-mono text-base font-black leading-none text-gold">
                        {fa(String(i + 1).padStart(2, '0'))}
                      </span>
                      <p className="text-right text-sm leading-7 text-ink-soft">{goal}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            </section>

            {/* 5. Certificate */}
            <section id="certificate" className="scroll-mt-36 border-t border-line pt-8">
              <Reveal>
                <div className="overflow-hidden rounded-2xl border border-gold/40 bg-paper p-6 sm:p-7">
                  <div className={details.certificateImage ? 'grid items-center gap-6 sm:grid-cols-[1fr_14rem]' : ''}>
                    <div>
                      <p className="eyebrow">گواهینامه پایان دوره</p>
                      <h2 className="mt-2.5 text-xl font-black text-ink">
                        {details.certificateTitle}
                      </h2>
                      <p className="mt-3 text-sm leading-8 text-ink-soft">
                        {details.certificateText}
                      </p>
                    </div>
                    {details.certificateImage && (
                      <div className="overflow-hidden rounded-xl border border-line bg-white p-2 shadow-card">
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
            </section>

            {/* 6. Instructor */}
            {instructor && (
              <section id="instructor" className="scroll-mt-36 border-t border-line pt-8">
                <Reveal>
                  <p className="eyebrow">راهبر آموزشی</p>
                  <h2 className="mt-2.5 text-xl font-black text-ink sm:text-2xl">مدرس دوره</h2>
                  <div className="mt-5 flex flex-col gap-5 rounded-2xl border border-line bg-paper p-6 sm:flex-row sm:items-start">
                    {instructor.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={instructor.photo}
                        alt={instructor.name}
                        className="h-24 w-24 shrink-0 rounded-2xl border border-gold/40 object-cover object-top shadow-card"
                      />
                    ) : (
                      <span className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl border border-gold/40 bg-brand text-2xl font-black text-white">
                        {instructor.name.trim().charAt(0)}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-extrabold text-ink">{instructor.name}</h3>
                      {instructor.role && (
                        <p className="mt-0.5 text-right text-xs font-bold text-brand sm:text-sm">{instructor.role}</p>
                      )}
                      {instructor.bio && (
                        <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm leading-7 text-ink-soft">
                          {instructor.bio}
                        </p>
                      )}
                      <Link
                        href={`/team/${encodeURIComponent(instructor.slug)}/`}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline sm:text-sm"
                      >
                        مشاهده کامل رزومه ←
                      </Link>
                    </div>
                  </div>
                </Reveal>
              </section>
            )}
          </div>

          {/* ---------- LEFT COLUMN: STICKY "دوره در یک نگاه" CARD ---------- */}
          <aside id="at-a-glance" className="order-first scroll-mt-36 lg:order-none lg:sticky lg:top-[calc(var(--nav-h)+3.75rem)]">
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
              <div className="navy-stage relative px-5 py-4 text-white">
                <div className="navy-grid absolute inset-0" aria-hidden />
                <div className="relative flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-white">دوره در یک نگاه</h2>
                  <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-soft">
                    Retail PRO
                  </span>
                </div>
              </div>

              <dl className="divide-y divide-line/80 px-5 py-2 text-sm">
                {glanceRows.map((row) => (
                  <div key={row.label} className="flex items-start justify-between gap-3 py-3">
                    <dt className="shrink-0 text-xs font-semibold text-ink-mute">{row.label}</dt>
                    <dd className="text-left text-xs font-extrabold text-ink">
                      <span>{row.value}</span>
                      {row.href && row.note && (
                        <a
                          href={row.href}
                          className="mt-0.5 block text-[11px] font-semibold text-brand hover:underline"
                        >
                          ({row.note})
                        </a>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="space-y-3 border-t border-line bg-paper/80 p-5">
                {(site.phone || site.phone2) && (
                  <div className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-center">
                    <p className="text-[11px] font-semibold text-ink-mute">مشاوره تلفنی مستقیم</p>
                    <div className="mt-1 text-sm font-black text-brand">
                      <PhoneLinks numbers={[String(site.phone ?? ''), String(site.phone2 ?? '')]} />
                    </div>
                  </div>
                )}

                <a href="#register" className="btn-gold w-full !py-2.5 text-xs">
                  مشاوره و پیش‌ثبت‌نام
                </a>
                <Link
                  href={`/register/?course=${encodeURIComponent(course.id)}`}
                  className="btn-secondary w-full !py-2.5 text-xs"
                >
                  ثبت‌نام مستقیم در دوره
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ================= PRE-REGISTRATION & CONSULTATION FORM ================= */}
      <section id="register" className="navy-stage relative scroll-mt-24 overflow-hidden py-11 text-white sm:py-14">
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

      {/* ================= OTHER STANDARD COURSES ================= */}
      {others.length > 0 && (
        <section className="section border-t border-line bg-paper-soft">
          <div className="container-x">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">ادامه مسیر یادگیری</p>
                <h2 className="mt-2 text-xl font-black text-ink sm:text-2xl">
                  سایر دوره‌های استاندارد آکادمی
                </h2>
              </div>
              <Link href="/programs/standard/" className="btn-secondary !py-2 text-xs">
                همه دوره‌های استاندارد
              </Link>
            </div>

            <div className="mt-6 grid auto-rows-fr gap-4 md:grid-cols-3">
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
