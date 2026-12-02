'use client';

export function ExportCredentialsButton({ orgId, orgName }: { orgId: number; orgName: string }) {
  return (
    <form
      method="POST"
      action="/admin/orgs/export-credentials/"
      onSubmit={(e) => {
        if (
          !confirm(
            `رمز عبور همه‌ی اعضای «${orgName}» ریست می‌شود و فایل اکسل شامل کد دانشجویی، نام کاربری و رمز عبور جدید دانلود می‌شود. ادامه می‌دهید؟`,
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="orgId" value={orgId} />
      <button type="submit" className="btn-primary !py-2.5 text-xs">
        ریست رمز و خروجی اکسل (با رمز عبور)
      </button>
    </form>
  );
}
