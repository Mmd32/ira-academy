import Link from 'next/link';
import { requireAdmin } from '@/server/guard';

import { resolveCourseDetails, type CourseSyllabusItem } from '@/content/course-details';
import { getAllCourses, getProgramModels } from '@/server/content';
import { listPeople } from '@/server/people';

import { saveCourseAction } from '../../content-actions';
import { ImageInput } from '../../ImageInput';
import { Field, PageTitle, fieldBox } from '../../ui';

export const dynamic = 'force-dynamic';

type Props = { searchParams: { id?: string } };

function formatSyllabus(syllabus: CourseSyllabusItem[]): string {
  return syllabus
    .map((m) => [`# ${m.title}`, ...m.items].join('\n'))
    .join('\n\n');
}

export default function EditCoursePage({ searchParams }: Props) {
  requireAdmin();
  const all = getAllCourses();
  const course = searchParams.id ? all.find((c) => c.id === searchParams.id) : undefined;
  const models = getProgramModels();
  const people = listPeople();
  const details = course
    ? resolveCourseDetails(course.id, course.blurb, course.audience, course.details)
    : undefined;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle eyebrow="محتوا" title={course ? 'ویرایش دوره' : 'دوره‌ی جدید'} />
        {course && (
          <a
            href={`/programs/${encodeURIComponent(course.id)}/`}
            target="_blank"
            className="text-xs font-bold text-brand hover:underline"
          >
            مشاهده صفحه لندینگ دوره ↗
          </a>
        )}
      </div>

      <form action={saveCourseAction} className="mt-8 grid gap-8">
        {course && <input type="hidden" name="originalId" value={course.id} />}

        <section className="card grid gap-5 p-7">
          <h2 className="font-extrabold text-ink">مشخصات اصلی کارت دوره</h2>

          <Field label="عنوان دوره">
            <input name="title" defaultValue={course?.title} required className={fieldBox} />
          </Field>

          <Field label="توضیح کوتاه" hint="همان متنی که در کارت دوره دیده می‌شود">
            <textarea name="blurb" rows={3} defaultValue={course?.blurb} className={fieldBox} />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="شناسه" hint="انگلیسی؛ در نشانی صفحه دوره و ثبت‌نام می‌آید">
              <input
                name="id"
                defaultValue={course?.id}
                required
                pattern="[a-z0-9-]+"
                className={`${fieldBox} ltr`}
              />
            </Field>
            <Field label="مخاطب" hint="مثلاً مدیران فروشگاه">
              <input name="audience" defaultValue={course?.audience} className={fieldBox} />
            </Field>
            <Field label="تعداد مبحث">
              <input
                name="sessions"
                type="number"
                min={0}
                defaultValue={course?.sessions ?? 0}
                className={`${fieldBox} ltr`}
              />
            </Field>
            <Field label="ساعت">
              <input
                name="hours"
                type="number"
                min={0}
                defaultValue={course?.hours ?? 0}
                className={`${fieldBox} ltr`}
              />
            </Field>
            <Field label="نوع برگزاری">
              <select name="model" defaultValue={course?.model ?? 'standard'} className={fieldBox}>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="ترتیب نمایش" hint="عدد کوچک‌تر، بالاتر">
              <input
                name="position"
                type="number"
                defaultValue={course?.order ?? 0}
                className={`${fieldBox} ltr`}
              />
            </Field>
          </div>

          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={course ? course.enabled : true}
              className="h-4 w-4"
            />
            <span className="font-semibold text-ink">روی سایت نمایش داده شود</span>
          </label>
        </section>

        <section className="card grid gap-5 p-7">
          <h2 className="font-extrabold text-ink">اطلاعات صفحه لندینگ دوره (دوره در یک نگاه)</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="برچسب بالای صفحه" hint="مثلاً سطح پایه · همراه با پروژه پایانی">
              <input name="badge" defaultValue={details?.badge ?? ''} className={fieldBox} />
            </Field>
            <Field label="شهریه دوره" hint="مثلاً ۱۸,۵۰۰,۰۰۰ تومان (خالی = استعلام در مشاوره)">
              <input name="price" defaultValue={details?.price ?? ''} className={fieldBox} />
            </Field>
            <Field label="تاریخ شروع" hint="مثلاً بهمن ۱۴۰۵">
              <input name="startDate" defaultValue={details?.startDate ?? ''} className={fieldBox} />
            </Field>
            <Field label="زمان برگزاری" hint="مثلاً پنج‌شنبه‌ها · ساعت ۹ تا ۱۷">
              <input name="schedule" defaultValue={details?.schedule ?? ''} className={fieldBox} />
            </Field>
            <Field label="نحوه اجرا" hint="مثلاً حضوری و پخش آنلاین">
              <input name="format" defaultValue={details?.format ?? ''} className={fieldBox} />
            </Field>
            <Field label="مدرس دوره" hint="پروفایل او در صفحه دوره نمایش داده می‌شود">
              <select name="instructorSlug" defaultValue={details?.instructorSlug ?? ''} className={fieldBox}>
                <option value="">انتخاب نشده</option>
                {people.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name} {p.role ? `(${p.role})` : ''}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="درباره دوره (توضیح کامل)" hint="پاراگراف‌ها را با یک خط خالی جدا کنید">
            <textarea name="about" rows={6} defaultValue={details?.about ?? ''} className={fieldBox} />
          </Field>

          <Field
            label="سرفصل‌های دوره"
            hint="عنوان هر فصل را با # شروع کنید و زیرموضوع‌ها را در خط‌های بعدی بنویسید"
          >
            <textarea
              name="syllabus"
              rows={10}
              defaultValue={details ? formatSyllabus(details.syllabus) : ''}
              placeholder={'# عنوان فصل اول\nزیرموضوع ۱\nزیرموضوع ۲\n\n# عنوان فصل دوم\nزیرموضوع ۱'}
              className={fieldBox}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="مخاطبین دوره" hint="هر خط یک مورد">
              <textarea
                name="audiences"
                rows={5}
                defaultValue={details?.audiences.join('\n') ?? ''}
                className={fieldBox}
              />
            </Field>
            <Field label="اهداف و دستاوردهای دوره" hint="هر خط یک مورد">
              <textarea
                name="goals"
                rows={5}
                defaultValue={details?.goals.join('\n') ?? ''}
                className={fieldBox}
              />
            </Field>
          </div>

          <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
            <Field label="عنوان گواهینامه">
              <input
                name="certificateTitle"
                defaultValue={details?.certificateTitle ?? ''}
                className={fieldBox}
              />
            </Field>
            <div>
              <span className="text-sm font-semibold text-ink">تصویر نمونه گواهینامه (اختیاری)</span>
              <ImageInput name="certificateImage" defaultValue={details?.certificateImage ?? ''} />
            </div>
          </div>

          <Field label="توضیح گواهینامه">
            <textarea
              name="certificateText"
              rows={2}
              defaultValue={details?.certificateText ?? ''}
              className={fieldBox}
            />
          </Field>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn-primary">
            ذخیره
          </button>
          <Link href="/admin/courses/" className="text-sm text-ink-mute hover:text-ink">
            انصراف
          </Link>
        </div>
      </form>
    </>
  );
}
