'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

import { currentUser, pruneSessions, signIn, signOut } from '@/server/auth';
import { deleteLead, updateLead } from '@/server/leads';
import { LEAD_STATUSES, type LeadStatus } from '@/lib/leads-shared';

/** In-memory brute-force guard for admin sign-in (8 failures / 15 min per IP or username). */
const LOGIN_WINDOW_MS = 15 * 60_000;
const LOGIN_MAX_FAILURES = 8;
const loginFailures = new Map<string, number[]>();

function tooManyLoginFailures(key: string): boolean {
  const now = Date.now();
  const recent = (loginFailures.get(key) ?? []).filter((t) => now - t < LOGIN_WINDOW_MS);
  loginFailures.set(key, recent);
  return recent.length >= LOGIN_MAX_FAILURES;
}

function noteLoginFailure(key: string) {
  loginFailures.set(key, [...(loginFailures.get(key) ?? []), Date.now()]);
  if (loginFailures.size > 1000) {
    const now = Date.now();
    loginFailures.forEach((times, k) => {
      if (times.every((t) => now - t >= LOGIN_WINDOW_MS)) loginFailures.delete(k);
    });
  }
}

/** Every action that changes something calls this first. */
function requireUser() {
  const user = currentUser();
  if (!user) redirect('/admin/login/');
  return user;
}

export async function signInAction(_prev: string | null, formData: FormData): Promise<string | null> {
  const username = String(formData.get('username') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!username || !password) return 'نام کاربری و رمز را وارد کنید.';

  const h = headers();
  const ip = (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? 'unknown').trim();
  const userKey = `u:${username.toLowerCase()}`;
  const ipKey = `ip:${ip}`;
  if (tooManyLoginFailures(ipKey) || tooManyLoginFailures(userKey)) {
    return 'تلاش‌های ناموفق زیاد است؛ ۱۵ دقیقه دیگر دوباره امتحان کنید.';
  }

  pruneSessions();
  const user = signIn(username, password);
  if (!user) {
    noteLoginFailure(ipKey);
    noteLoginFailure(userKey);
    return 'نام کاربری یا رمز درست نیست.';
  }

  loginFailures.delete(userKey);
  redirect('/admin/');
}

export async function signOutAction() {
  signOut();
  redirect('/admin/login/');
}

export async function updateLeadAction(formData: FormData) {
  const user = requireUser();

  const id = Number(formData.get('id'));
  const status = String(formData.get('status') ?? '') as LeadStatus;
  const callNotes = String(formData.get('callNotes') ?? '');

  if (!id || !(status in LEAD_STATUSES)) return;

  updateLead(id, { status, callNotes, handledBy: user.displayName || user.username });
  revalidatePath('/admin/leads');
}

export async function deleteLeadAction(formData: FormData) {
  requireUser();
  const id = Number(formData.get('id'));
  if (id) deleteLead(id);
  revalidatePath('/admin/leads');
}
