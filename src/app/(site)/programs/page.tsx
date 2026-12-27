import { isOn } from '@/server/sections';
import { ui } from '@/server/ui';
import type { Metadata } from 'next';
import Link from 'next/link';

/**
 * Rendered per request: its content comes from the database, and an editor who
 * saves a change in the panel must see it on the site immediately. At this
 * traffic a SQLite read per request costs microseconds.
 */
export const dynamic = 'force-dynamic';


import { PageHeader, ComingSoon } from '@/components/PageHeader';
import { Reveal } from '@/components/Reveal';
import { FeaturedCourse } from '@/components/programs/FeaturedCourse';
import { CourseFlipCards } from '@/components/programs/CourseFlipCards';
import { CourseSearch, type SearchableCourse } from '@/components/programs/CourseSearch';
import { resolveCourseDetails } from '@/content/course-details';
import {
  workshops,
  seminars,
  pastEvents,
  calendar,
} from '@/content/programs';
import { getProgramModels, getVisibleCourses, getWorkshops, getSeminars } from '@/server/content';
import { fa } from '@/lib/text';
import { BilingualTerm } from '@/components/BilingualTerm';
import { CourseBlurb } from '@/components/CourseBlurb';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema, courseListSchema } from '@/lib/seo';
import { getSite } from '@/server/content';

export const metadata: Metadata = {
  description:
    'دوره‌های تخصصی دانش‌محور، کارگاه‌های مهارت‌محور و سمینارهای آکادمی ریتیل ایران همراه با امکان ثبت‌نام مستقیم در هر برنامه.',
  title: 'برنامه‌های آموزشی',
  alternates: { canonical: '/programs/' },
};

const registerCta =
  'inline-flex h-9 items-center justify-center rounded-full bg-brand px-4 text-xs font-bold text-white transition-colors hover:bg-brand-500';
const moreCta =
  'inline-flex h-9 items-center justify-center rounded-full border border-line bg-paper px-3.5 text-xs font-bold text-ink transition-colors hover:border-brand hover:bg-white hover:text-brand';

export default function ProgramsPage() {
  const SHOW_FEATURED = isOn('programs.featured');
  const SHOW_FLIP_CARDS = isOn('programs.flipCards');
  const SHOW_WORKSHOPS = isOn('programs.workshops');
  const SHOW_SEMINARS = isOn('programs.seminars');
  const SHOW_PAST_EVENTS = isOn('programs.pastEvents');
  const SHOW_CALENDAR = isOn('programs.calendar');
  const SHOW_MBA = isOn('programs.mba');
  const SHOW_LEGACY_MODELS = !SHOW_FLIP_CARDS;
  const programModels = getProgramModels();
  const visibleCourses = getVisibleCourses();
  const workshops = getWorkshops();
  const seminars = getSeminars();
  const site = getSite();

  const modelTitleById = new Map(programModels.map((m) => [m.id, m.title]));
  const searchableCourses: SearchableCourse[] = visibleCourses.map((c) => {
    const d = resolveCourseDetails(c.id, c.blurb, c.audience, c.details);
    const keywords = [
      d.badge ?? '',
      d.about,
      d.format,
      ...d.audiences,
      ...d.goals,
      ...d.syllabus.flatMap((m) => [m.title, ...m.items]),
    ].join(' ');
    return {
      id: c.id,
      title: c.title,
      blurb: c.blurb,
      audience: c.audience,
      sessions: c.sessions,
      hours: c.hours,
      modelLabel: modelTitleById.get(c.model) ?? 'دوره‌های استاندارد',
      keywords,
    };
  });

  return (
    <>
      <JsonLd data={courseListSchema(visibleCourses, site)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'خانه', path: '/' },
          { name: 'برنامه‌های آموزشی', path: '/programs/' },
        ])}
      />

      <PageHeader
        eyebrow={ui('page.programs.eyebrow')}
        title={ui('page.programs.title')}
        lead={ui('page.programs.lead')}
      />

      {SHOW_FEATURED && <FeaturedCourse />}

      <section id="courses" className="section !pt-6 sm:!pt-8 bg-white">
        <div className="container-x">
          <Reveal>
            <p className="eyebrow">{ui('programs.courses.eyebrow')}</p>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl">{ui('programs.courses.title')}</h2>
          </Reveal>

          <CourseSearch courses={searchableCourses} />

          {SHOW_FLIP_CARDS && <CourseFlipCards />}

          <Reveal delay={0.1}>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-ink-soft sm:mt-8 sm:text-base">
              {ui('programs.courses.lead')}
            </p>
          </Reveal>

          {SHOW_LEGACY_MODELS && (
            <div className="mt-8 space-y-4">
              {programModels.map((model, i) => {
                const modelCourses = visibleCourses.filter((course) => course.model === model.id);

                return (
                  <Reveal key={model.id}>
                    <details
                      open={i === 0}
                      className="group overflow-hidden rounded-2xl border border-line bg-white shadow-card"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 marker:content-none sm:gap-4 sm:p-6 [&::-webkit-details-marker]:hidden">
                        <span className="min-w-0">
                          <BilingualTerm
                            term={model.title}
                            className="block text-lg font-extrabold text-brand"
                            latinClassName="mt-0.5 block text-xs font-normal text-ink-mute"
                          />
                          <span className="mt-1 block text-sm leading-7 text-ink-soft">
                            {model.desc}
                          </span>
                        </span>

                        <span className="flex shrink-0 items-center gap-3">
                          <span
                            className={
                              modelCourses.length > 0
                                ? 'rounded-full bg-brand/5 px-3 py-1 text-[11px] font-bold text-brand-600'
                                : 'rounded-full bg-gold/15 px-3 py-1 text-[11px] font-black text-gold'
                            }
                          >
                            {modelCourses.length > 0
                              ? `${fa(modelCourses.length)} دوره`
                              : 'به‌زودی'}
                          </span>
                          <span
                            aria-hidden
                            className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-mute transition-transform duration-300 group-open:rotate-180"
                          >
                            ▾
                          </span>
                        </span>
                      </summary>

                      <div className="border-t border-line bg-paper p-5 sm:p-6">
                        {modelCourses.length === 0 ? (
                          <p className="py-4 text-center text-sm text-ink-mute">
                            دوره‌های این بخش به‌زودی اعلام می‌شود.
                          </p>
                        ) : (
                          <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {modelCourses.map((course) => (
                              <div
                                key={course.id}
                                className="group/card relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/50 hover:shadow-lift"
                              >
                                <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-l from-transparent via-gold/70 to-transparent opacity-0 transition-opacity duration-300 group-hover/card:opacity-100" />
                                <span className="w-fit rounded-full border border-brand/10 bg-brand/5 px-3 py-1 text-[10px] font-bold text-brand-600">
                                  {course.audience}
                                </span>
                                <h4 className="mt-3 text-base font-extrabold leading-8 text-ink">
                                  {course.title}
                                </h4>
                                <CourseBlurb text={course.blurb} className="mt-2 flex-1 text-sm leading-7 text-ink-soft" />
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
                            ))}
                          </div>
                        )}
                      </div>
                    </details>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {SHOW_WORKSHOPS && (
  <section id="workshops" className="section border-y border-line bg-paper-soft">
          <div className="container-x">
            <Reveal>
              <p className="eyebrow">کارگاه‌ها</p>
              <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl">مهارت‌محور و فشرده</h2>
            </Reveal>
            <div className="mt-6 grid auto-rows-fr gap-4 md:grid-cols-3">
              {workshops.map((workshop) => (
                <Reveal key={workshop.id} className="h-full">
                  <div className="card flex h-full flex-col p-6">
                    <h3 className="text-base font-extrabold leading-8 text-ink">{workshop.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-7 text-ink-soft">{workshop.blurb}</p>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                      <span className="text-xs font-semibold text-ink-mute">{workshop.duration}</span>
                      <Link href={`/register/?course=${workshop.id}`} className={registerCta}>
                        ثبت‌نام
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {SHOW_SEMINARS && (
  <section id="seminars" className="section bg-white">
          <div className="container-x">
            <Reveal>
              <p className="eyebrow">سمینارها و وبینارها</p>
              <h2 className="mt-3 text-2xl sm:text-3xl lg:text-4xl">رویدادهای دانشی آکادمی</h2>
            </Reveal>
            <div className="mt-6 grid auto-rows-fr gap-4 md:grid-cols-2">
              {seminars.map((seminar) => (
                <Reveal key={seminar.id} className="h-full">
                  <div className="card flex h-full items-center justify-between gap-4 p-6">
                    <div>
                      <span className="w-fit rounded-full bg-gold/15 px-3 py-1 text-[10px] font-black text-gold">
                        {seminar.type}
                      </span>
                      <h3 className="mt-3 font-extrabold text-ink">{seminar.title}</h3>
                      <p className="mt-1 text-sm leading-7 text-ink-soft">{seminar.blurb}</p>
                    </div>
                    <Link href={`/register/?course=${seminar.id}`} className={registerCta}>
                      ثبت‌نام
                    </Link>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {(SHOW_PAST_EVENTS || SHOW_MBA) && (
      <section className="section border-t border-line bg-paper-soft">
        <div
          className={`container-x grid gap-10 ${SHOW_PAST_EVENTS ? 'lg:grid-cols-2' : ''}`}
        >
          {SHOW_PAST_EVENTS && (
            <Reveal>
              <div className="card h-full p-8">
                <p className="eyebrow">دوره‌های برگزارشده</p>
                <ul className="mt-5 space-y-3">
                  {pastEvents.map((event) => (
                    <li
                      key={event}
                      className="flex items-start gap-3 text-sm leading-7 text-ink-soft"
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      {event}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}
          {SHOW_MBA && (
          <Reveal>
            <div className="card h-full p-8 opacity-80">
              <p className="eyebrow">
                MBA و Mini MBA تخصصی <ComingSoon />
              </p>
              <p className="mt-4 leading-8 text-ink-soft">
                دوره‌های MBA تخصصی ریتیل (طبق استانداردهای جهانی و با مجوز وزارت علوم) در
                آینده ارائه می‌شود. برای اطلاع از زمان شروع، در بخش «اعلام علاقه‌مندی» ثبت‌نام
                کنید یا با مشاوران آکادمی در تماس باشید.
              </p>
              <Link href="/register/?course=mba" className="btn-secondary mt-6 !py-2.5 text-xs">
                اعلام علاقه‌مندی
              </Link>
            </div>
          </Reveal>
          )}
        </div>
      </section>
      )}

      {SHOW_CALENDAR && (
  <section id="calendar" className="section border-t border-line bg-white">
          <div className="container-x">
            <Reveal>
              <div className="card p-8">
                <p className="eyebrow">
                  {calendar.title} <ComingSoon />
                </p>
                <p className="mt-4 leading-8 text-ink-soft">{calendar.text}</p>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
