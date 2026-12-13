'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

import { currentUser } from '@/server/auth';
import {
  addStudentsToGroup,
  createGroup,
  createOrg,
  deleteOrg,
  enroll,
  setOrgMembers,
  updateOrg,
  createStudent,
  deleteGroup,
  deleteStudent,
  normalizePhone,
  toLatinDigits,
  resetStudentPassword,
  setGroupMembers,
  updateGroup,
  updateStudent,
} from '@/server/students';
import {
  deleteAttempt,
  deleteExam,
  deleteQuestion,
  parseQuestionBlocks,
  saveExam,
  saveQuestion,
  setExamGroups,
  validateQuestion,
} from '@/server/exams';
import { saveSeoSettings } from '@/server/seo-settings';
import { saveUi } from '@/server/ui';
import { getPage } from '@/server/content';
import { savePage } from '@/server/pages-write';
import { saveSections } from '@/server/sections';
import { saveImages } from '@/server/images';
import { deletePerson, savePerson, PERSON_KINDS, type PersonKind } from '@/server/people';
import { RESULT_MODES, type ResultMode } from '@/lib/exam-shared';
import { fromTehranInput } from '@/lib/tehran-time';

/** Every action here changes data, so every action starts by checking the admin. */
function requireUser() {
  const user = currentUser();
  if (!user) redirect('/admin/login/');
  return user;
}

const ids = (formData: FormData, key: string) =>
  formData
    .getAll(key)
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0);

/* ------------------------------- students ------------------------------- */

export type Credential = { name: string; nationalId: string; password: string };
export type StudentsState = {
  created: Credential[];
  errors: string[];
} | null;

export async function createStudentAction(_prev: StudentsState, formData: FormData): Promise<StudentsState> {
  requireUser();
  const result = createStudent({
    name: String(formData.get('name') ?? ''),
    nationalId: String(formData.get('nationalId') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    store: String(formData.get('store') ?? ''),
    password: String(formData.get('password') ?? ''),
  });

  revalidatePath('/admin/students');
  if (!result.ok) return { created: [], errors: [result.error] };

  const groupId = Number(formData.get('groupId'));
  if (groupId) addStudentsToGroup(groupId, [result.id]);
  const orgId = Number(formData.get('orgId'));
  if (orgId) enroll(result.id, orgId);
  return { created: [{ name: result.name, nationalId: result.nationalId, password: result.password }], errors: [] };
}

/**
 * Bulk add. One student per line, parts separated by a tab (pasted from Excel),
 * a comma or a semicolon. The national ID (ten digits) and an optional mobile
 * number (09…) are recognised wherever they are; the remaining parts are, in
 * order: name, store, password. Rows that fail are listed and do not stop the
 * others.
 */
export async function importStudentsAction(_prev: StudentsState, formData: FormData): Promise<StudentsState> {
  requireUser();
  const lines = String(formData.get('rows') ?? '')
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const created: Credential[] = [];
  const errors: string[] = [];
  const newIds: number[] = [];

  lines.forEach((line, i) => {
    const parts = line.split(/\t|;|,|،/).map((p) => p.trim()).filter(Boolean);
    const digitsOf = (p: string) => toLatinDigits(p);
    const idIdx = parts.findIndex((p) => /^\d{10}$/.test(digitsOf(p)) && !digitsOf(p).startsWith('09'));
    if (idIdx < 0) {
      errors.push(`سطر ${i + 1}: کد ملی (۱۰ رقم) پیدا نشد`);
      return;
    }
    const rest = parts.filter((_, idx) => idx !== idIdx);
    const phoneIdx = rest.findIndex((p) => /^09\d{9}$/.test(normalizePhone(p)));
    const phone = phoneIdx >= 0 ? rest[phoneIdx] : '';
    const words = rest.filter((_, idx) => idx !== phoneIdx);

    const result = createStudent({
      nationalId: parts[idIdx],
      name: words[0] ?? '',
      store: words[1] ?? '',
      password: words[2] ?? '',
      phone,
    });
    if (result.ok) {
      created.push({ name: result.name, nationalId: result.nationalId, password: result.password });
      newIds.push(result.id);
    } else {
      errors.push(`سطر ${i + 1} (${result.name || result.nationalId}): ${result.error}`);
    }
  });

  const groupId = Number(formData.get('groupId'));
  if (groupId && newIds.length) addStudentsToGroup(groupId, newIds);
  const orgId = Number(formData.get('orgId'));
  if (orgId) newIds.forEach((id) => enroll(id, orgId));

  revalidatePath('/admin/students');
  return { created, errors };
}

export async function updateStudentAction(_prev: string | null, formData: FormData): Promise<string | null> {
  requireUser();
  const id = Number(formData.get('id'));
  if (!id) return 'دانش‌پذیر پیدا نشد';

  const error = updateStudent(id, {
    name: String(formData.get('name') ?? ''),
    nationalId: String(formData.get('nationalId') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    store: String(formData.get('store') ?? ''),
    active: formData.get('active') === 'on',
  });
  revalidatePath('/admin/students');
  return error ?? 'ذخیره شد';
}

export async function resetPasswordAction(_prev: string | null, formData: FormData): Promise<string | null> {
  requireUser();
  const id = Number(formData.get('id'));
  if (!id) return null;
  const password = resetStudentPassword(id, String(formData.get('password') ?? ''));
  return password;
}

export async function deleteStudentAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id'));
  if (id) deleteStudent(id);
  revalidatePath('/admin/students');
  revalidatePath('/admin/groups');
  revalidatePath('/admin/orgs');
  revalidatePath('/admin/exams');
}

/* -------------------------------- groups -------------------------------- */

export async function createGroupAction(formData: FormData) {
  requireUser();
  const result = createGroup(
    String(formData.get('name') ?? ''),
    String(formData.get('note') ?? ''),
    Number(formData.get('orgId')) || null,
  );
  if ('error' in result) redirect(`/admin/groups/?error=${encodeURIComponent(result.error)}`);
  redirect(`/admin/groups/edit/?id=${result.id}`);
}

export async function saveGroupAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id'));
  if (!id) redirect('/admin/groups/');

  const error = updateGroup(
    id,
    String(formData.get('name') ?? ''),
    String(formData.get('note') ?? ''),
    Number(formData.get('orgId')) || null,
  );
  if (error) redirect(`/admin/groups/edit/?id=${id}&error=${encodeURIComponent(error)}`);

  setGroupMembers(id, ids(formData, 'member'));
  revalidatePath('/admin/orgs');
  revalidatePath('/admin/groups');
  revalidatePath('/admin/students');
  redirect(`/admin/groups/edit/?id=${id}&saved=1`);
}

export async function deleteGroupAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id'));
  if (id) deleteGroup(id);
  revalidatePath('/admin/groups');
  redirect('/admin/groups/');
}

/* ----------------------------- organisations ---------------------------- */

export async function createOrgAction(formData: FormData) {
  requireUser();
  const result = createOrg({
    name: String(formData.get('name') ?? ''),
    prefix: String(formData.get('prefix') ?? ''),
    note: String(formData.get('note') ?? ''),
  });
  if ('error' in result) redirect(`/admin/orgs/?error=${encodeURIComponent(result.error)}`);
  redirect(`/admin/orgs/edit/?id=${result.id}`);
}

export async function saveOrgAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id'));
  if (!id) redirect('/admin/orgs/');

  const error = updateOrg(id, {
    name: String(formData.get('name') ?? ''),
    prefix: String(formData.get('prefix') ?? ''),
    note: String(formData.get('note') ?? ''),
  });
  if (error) redirect(`/admin/orgs/edit/?id=${id}&error=${encodeURIComponent(error)}`);

  setOrgMembers(id, ids(formData, 'member'));
  revalidatePath('/admin/orgs');
  revalidatePath('/admin/students');
  redirect(`/admin/orgs/edit/?id=${id}&saved=1`);
}

export async function deleteOrgAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id'));
  if (id) deleteOrg(id);
  revalidatePath('/admin/orgs');
  redirect('/admin/orgs/');
}

/* --------------------------------- exams -------------------------------- */

export async function saveExamAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id')) || null;

  const title = String(formData.get('title') ?? '').trim();
  if (!title) redirect(`/admin/exams/edit/${id ? `?id=${id}&` : '?'}error=${encodeURIComponent('عنوان آزمون خالی است')}`);

  const mode = String(formData.get('resultMode') ?? 'immediate');
  const resultMode = (mode in RESULT_MODES ? mode : 'immediate') as ResultMode;

  const startAt = fromTehranInput(String(formData.get('startAt') ?? ''));
  const endAt = fromTehranInput(String(formData.get('endAt') ?? ''));
  if (startAt && endAt && new Date(endAt) <= new Date(startAt)) {
    redirect(
      `/admin/exams/edit/${id ? `?id=${id}&` : '?'}error=${encodeURIComponent('پایان بازه باید بعد از شروع باشد')}`,
    );
  }

  const duration = Number(formData.get('durationMin'));
  const pass = String(formData.get('passPercent') ?? '').trim();
  const qCountRaw = String(formData.get('questionCount') ?? '').trim();
  const qCountNum = Number(qCountRaw);

  const examId = saveExam(id, {
    title,
    description: String(formData.get('description') ?? ''),
    published: formData.get('published') === 'on',
    startAt,
    endAt,
    durationMin: Number.isInteger(duration) && duration > 0 ? duration : null,
    maxAttempts: Math.max(1, Math.min(20, Number(formData.get('maxAttempts')) || 1)),
    questionCount: qCountRaw && Number.isInteger(qCountNum) && qCountNum > 0 ? qCountNum : null,
    shuffleQuestions: formData.get('shuffleQuestions') === 'on',
    shuffleOptions: formData.get('shuffleOptions') === 'on',
    resultMode,
    showAnswers: formData.get('showAnswers') === 'on',
    passPercent: pass && Number(pass) >= 0 && Number(pass) <= 100 ? Math.round(Number(pass)) : null,
  });

  setExamGroups(examId, ids(formData, 'group'));
  revalidatePath('/admin/exams');
  revalidatePath('/portal');
  redirect(`/admin/exams/edit/?id=${examId}&saved=1`);
}

export async function deleteExamAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id'));
  if (id) deleteExam(id);
  revalidatePath('/admin/exams');
  revalidatePath('/portal');
  redirect('/admin/exams/');
}

export async function toggleExamPublishedAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id'));
  const next = formData.get('published') === '1' ? 1 : 0;
  if (id) {
    const { db } = await import('@/server/db');
    db().prepare(`UPDATE exams SET published = ? WHERE id = ?`).run(next, id);
  }
  revalidatePath('/admin/exams');
  revalidatePath('/portal');
  redirect('/admin/exams/');
}

export type QuestionState = { ok: boolean; message: string } | null;

export async function saveQuestionAction(_prev: QuestionState, formData: FormData): Promise<QuestionState> {
  requireUser();
  const examId = Number(formData.get('examId'));
  const id = Number(formData.get('id')) || null;
  if (!examId) return { ok: false, message: 'آزمون پیدا نشد' };

  const q = {
    text: String(formData.get('text') ?? ''),
    options: [0, 1, 2, 3].map((i) => String(formData.get(`option${i}`) ?? '')),
    correct: Number(formData.get('correct')),
    points: Number(formData.get('points') || 1),
  };
  const problem = validateQuestion(q);
  if (problem) return { ok: false, message: problem };

  saveQuestion(examId, id, q);
  revalidatePath('/admin/exams/questions');
  return { ok: true, message: id ? 'ذخیره شد' : 'سؤال اضافه شد' };
}

export async function deleteQuestionAction(formData: FormData) {
  requireUser();
  const examId = Number(formData.get('examId'));
  const id = Number(formData.get('id'));
  if (examId && id) deleteQuestion(examId, id);
  revalidatePath('/admin/exams/questions');
}

export async function importQuestionsAction(_prev: QuestionState, formData: FormData): Promise<QuestionState> {
  requireUser();
  const examId = Number(formData.get('examId'));
  if (!examId) return { ok: false, message: 'آزمون پیدا نشد' };

  const { questions, errors } = parseQuestionBlocks(String(formData.get('blocks') ?? ''));
  // All or nothing: a half-imported paper is harder to fix than a rejected one.
  if (errors.length) return { ok: false, message: errors.join('\n') };
  if (questions.length === 0) return { ok: false, message: 'سؤالی پیدا نشد' };

  for (const q of questions) saveQuestion(examId, null, q);
  revalidatePath('/admin/exams/questions');
  return { ok: true, message: `${questions.length} سؤال اضافه شد` };
}

export async function deleteAttemptAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id'));
  const examId = Number(formData.get('examId'));
  if (id) deleteAttempt(id);
  revalidatePath('/admin/exams/results');
  if (examId) redirect(`/admin/exams/results/?id=${examId}`);
}

/* ------------------------------ seo / analytics ------------------------- */

const SEO_LABELS: Record<string, string> = {
  ga4: 'شناسه‌ی Google Analytics',
  gtm: 'شناسه‌ی Tag Manager',
  googleVerification: 'کد تأیید Search Console',
  bingVerification: 'کد تأیید Bing',
  clarity: 'شناسه‌ی Clarity',
};

export async function saveSeoAction(_prev: string | null, formData: FormData): Promise<string | null> {
  requireUser();
  const get = (k: string) => String(formData.get(k) ?? '');
  const bad = saveSeoSettings({
    ga4: get('ga4'),
    gtm: get('gtm'),
    googleVerification: get('googleVerification'),
    bingVerification: get('bingVerification'),
    clarity: get('clarity'),
  });
  revalidatePath('/', 'layout');
  return bad.length ? `این مورد درست نبود و ذخیره نشد: ${bad.map((k) => SEO_LABELS[k]).join('، ')}` : 'ذخیره شد';
}

/* ------------------------- header, footer, wording ---------------------- */

export async function saveSiteWordingAction(_prev: string | null, formData: FormData): Promise<string | null> {
  requireUser();
  const values: Record<string, string> = {};
  formData.forEach((v, k) => {
    if (k.startsWith('ui:') && typeof v === 'string') values[k.slice(3)] = v;
  });
  const rejected = saveUi(values);
  revalidatePath('/', 'layout');
  return rejected.length
    ? `این لینک‌ها معتبر نبودند و ذخیره نشدند (باید با / یا https:// شروع شوند): ${rejected.length} مورد`
    : 'ذخیره شد و همین حالا روی سایت است';
}

export async function savePageAction(_prev: string | null, formData: FormData): Promise<string | null> {
  requireUser();
  const slug = String(formData.get('slug') ?? '');
  const seed = ((await import('@/content/pages')).pages as Record<string, unknown>)[slug];
  const current = getPage(slug, seed);
  const error = savePage(slug, current, String(formData.get('content') ?? ''));
  if (error) return error;
  revalidatePath(`/${slug}`);
  revalidatePath('/admin/pages');
  return 'ذخیره شد و همین حالا روی سایت است';
}

export async function saveSectionsAction(_prev: string | null, formData: FormData): Promise<string | null> {
  requireUser();
  saveSections(formData.getAll('on').map(String));
  revalidatePath('/', 'layout');
  return 'ذخیره شد و همین حالا روی سایت است';
}

/* ----------------------------- people / profiles ------------------------ */

export async function savePersonAction(formData: FormData) {
  requireUser();
  const get = (k: string) => String(formData.get(k) ?? '');
  const original = get('originalSlug') || null;
  const kind = get('kind');

  const result = savePerson(original, {
    slug: get('slug') || `person-${Date.now().toString(36)}`,
    kind: (kind in PERSON_KINDS ? kind : 'instructor') as PersonKind,
    name: get('name'),
    role: get('role'),
    groupLabel: get('groupLabel'),
    bio: get('bio'),
    photo: get('photo'),
    instagram: get('instagram'),
    linkedin: get('linkedin'),
    website: get('website'),
    email: get('email'),
    position: Number(get('position')) || 0,
    visible: formData.get('visible') === 'on',
  });

  const back = original ? `?slug=${encodeURIComponent(original)}&` : '?';
  if ('error' in result) redirect(`/admin/people/edit/${back}error=${encodeURIComponent(result.error)}`);

  revalidatePath('/', 'layout');
  redirect(`/admin/people/edit/?slug=${encodeURIComponent(result.slug)}&saved=1`);
}

export async function deletePersonAction(formData: FormData) {
  requireUser();
  const slug = String(formData.get('slug') ?? '');
  if (slug) deletePerson(slug);
  revalidatePath('/', 'layout');
  redirect('/admin/people/');
}

export async function saveImagesAction(_prev: string | null, formData: FormData): Promise<string | null> {
  requireUser();
  const values: Record<string, string> = {};
  formData.forEach((v, k) => {
    if (k.startsWith('img:') && typeof v === 'string') values[k.slice(4)] = v;
  });
  saveImages(values);
  revalidatePath('/', 'layout');
  return 'ذخیره شد و همین حالا روی سایت است';
}
