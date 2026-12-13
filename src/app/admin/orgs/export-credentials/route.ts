import { currentUser } from '@/server/auth';
import { orgCredentialsWorkbook } from '@/server/exam-export';

export const dynamic = 'force-dynamic';

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Resets an organisation's student passwords and downloads a fresh credentials Excel sheet. */
export async function POST(request: Request) {
  if (!currentUser()) return new Response('Unauthorized', { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new Response('Bad Request', { status: 400 });
  }
  const orgId = Number(form.get('orgId'));
  const file = orgId ? orgCredentialsWorkbook(orgId) : null;
  if (!file) return new Response('Not found', { status: 404 });

  return new Response(new Uint8Array(file.data), {
    headers: {
      'Content-Type': XLSX,
      'Content-Disposition': `attachment; filename="credentials.xlsx"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
      'Cache-Control': 'no-store',
    },
  });
}
