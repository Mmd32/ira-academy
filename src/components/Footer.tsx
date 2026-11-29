import { img } from '@/server/images';
import Link from 'next/link';
import { getSite } from '@/server/content';
import { SocialLinks } from '@/components/SocialLinks';
import { uiAll } from '@/server/ui';


export function Footer() {
  const site = getSite();
  const t = uiAll();
  // Four slots per column; a slot with an empty title is left out.
  const columns = [1, 2, 3].map((c) => ({
    title: t[`footer.${c}.title`],
    links: [1, 2, 3, 4]
      .map((l) => ({ label: t[`footer.${c}.${l}.label`], href: t[`footer.${c}.${l}.href`] }))
      .filter((l) => l.label && l.href),
  }));
  const year = new Date().getFullYear().toLocaleString('fa-IR', { useGrouping: false });

  return (
    <footer className="bg-[#0A1128] text-white">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img('site.logo')}
                alt={site.brand}
                className="h-full w-full object-contain brightness-0 invert"
              />
            </span>
            <span className="text-sm font-extrabold">{site.brand}</span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <SocialLinks site={site} className="mt-0" />
            {site.email && (
              <a
                href={`mailto:${site.email}`}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 text-xs text-white/80 transition-colors hover:border-gold hover:text-gold-soft ltr"
                aria-label={`ارسال ایمیل به ${site.email}`}
                title={String(site.email)}
              >
                <svg className="h-4 w-4 shrink-0 text-gold-soft" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                <span className="font-medium">{String(site.email)}</span>
              </a>
            )}
          </div>

          <p className="mt-6 max-w-xs text-xs leading-6 text-white/50">{site.footerText}</p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <div className="eyebrow-light">{column.title}</div>
            <ul className="mt-3 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center text-white/65 transition-colors hover:text-gold-soft">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-white/40">
        © {year} {site.brand} — {t['footer.copyright']}
      </div>
    </footer>
  );
}
