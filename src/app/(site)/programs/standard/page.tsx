import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHeader } from '@/components/PageHeader';
import { Reveal } from '@/components/Reveal';
import { JsonLd } from '@/components/JsonLd';
import { StandardCourseGrid, type StandardCourseItem } from '@/components/programs/StandardCourseGrid';
import { resolveCourseDetails } from '@/content/course-details';
import { getSite, getVisibleCourses } from '@/server/content';
import { breadcrumbSchema, courseListSchema } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'دوره‌های استاندارد (Retail PRO)',
  description:
    'دوره‌های عمومی و استاندارد آکادمی ریتیل ایران با سرفصل‌های مشخص، رویکرد کاملاً عملی و امکان ثبت‌نام آزاد.',
  alternates: { canonical: '/programs/standard/' },
};

export default function StandardProgramsPage() {
  const standardCourses = getVisibleCourses().filter((c) => c.model === 'standard');
  const site = getSite();

  const items: StandardCourseItem[] = standardCourses.map((c) => {
    const d = resolveCourseDetails(c.id, c.blurb, c.audience, c.details);
    const topics = [
      ...d.syllabus.map((m) => m.title),
      ...d.syllabus.flatMap((m) => m.items),
    ];
    const keywords = [
      d.badge ?? '',
      d.about,
      d.format,
      ...d.audiences,
      ...d.goals,
      ...topics,
    ].join(' ');
    return {
      id: c.id,
      title: c.title,
      blurb: c.blurb,
      audience: c.audience,
      sessions: c.sessions,
      hours: c.hours,
      keywords,
      topics,
    };
  });

  return (
    <>
      <JsonLd data={courseListSchema(standardCourses, site)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: 'خانه', path: '/' },
          { name: 'برنامه‌های آموزشی', path: '/programs/' },
          { name: 'دوره‌های استاندارد', path: '/programs/standard/' },
        ])}
      />

      <PageHeader
        eyebrow="Retail PRO"
        title="دوره‌های استاندارد"
        lead="دوره‌های عمومی آکادمی با سرفصل ثابت، رویکرد کاملاً عملی و ثبت‌نام آزاد."
      />

      <section className="section bg-white">
        <div className="container-x">
          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-mute">
              دوره‌های این بخش به‌زودی اعلام می‌شود.
            </p>
          ) : (
            <StandardCourseGrid courses={items} />
          )}

          {/* Back / Advisor CTA */}
          <Reveal delay={0.15}>
            <div className="mt-10 overflow-hidden rounded-3xl border border-line bg-paper p-6 text-center sm:p-8">
              <p className="text-xs font-bold text-brand">نیاز به راهنمایی دارید؟</p>
              <h3 className="mt-2 text-lg font-black text-ink sm:text-xl">
                مطمئن نیستید کدام دوره برای شما مناسب‌تر است؟
              </h3>
              <p className="mx-auto mt-3 max-w-xl !text-center text-xs leading-7 text-ink-soft sm:text-sm">
                مشاوران آموزشی آکادمی ریتیل ایران بر اساس نقش شغلی و تجربه شما، بهترین مسیر یادگیری را پیشنهاد می‌دهند.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link href="/contact/#advisors" className="btn-primary !px-6 !py-2.5 text-xs">
                  مشاوره رایگان
                </Link>
                <Link href="/programs/" className="btn-secondary !px-6 !py-2.5 text-xs">
                  بازگشت به برنامه‌های آموزشی
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
