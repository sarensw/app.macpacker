import Image from "next/image";
import Link from "next/link";
import type { Locale, Translations } from "@/lib/i18n";
import LanguageSwitcher from "@/components/client/LanguageSwitcher";
import { LabMark } from "@/components/icons";
import { REPO_URL } from "@/lib/links";

interface HeaderProps {
  locale: Locale;
  t: Translations;
  /** the page the header is on, marked in the nav */
  current?: "compare" | "lab" | "docs" | "changelog";
}

// Glass header, sticky on every page. The nav links to pages, not to sections of the
// home page; Download leads to the home page's download band, where every way is.
export default function Header({ locale, t, current }: HeaderProps) {
  const home = `/${locale}`;
  const links = [
    { id: "compare", name: t.nav.compare, href: `${home}/compare` },
    { id: "lab", name: t.nav.lab, href: `${home}/compatibilitylab` },
    { id: "docs", name: t.nav.docs, href: `${home}/docs` },
    { id: "changelog", name: t.nav.changelog, href: `${home}/changelog` },
  ] as const;

  return (
    <header className="mp-top">
      <div className="mp-wrap mp-top-row">
        <Link href={home} className="mp-brand">
          <Image src="/logo.png" alt="" width={26} height={26} priority />
          MacPacker
        </Link>
        <nav className="mp-nav" aria-label={t.nav.label}>
          {links.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              className={link.id === "lab" ? "mp-labname" : undefined}
              aria-current={link.id === current ? "page" : undefined}
            >
              {link.id === "lab" && <LabMark />}
              {link.name}
            </Link>
          ))}
        </nav>
        <div className="mp-top-r">
          <a className="mp-gh" href={REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <LanguageSwitcher locale={locale} />
          <Link href={`${home}#get`} className="mp-btn mp-btn-sm">
            {t.nav.downloadCta}
          </Link>
        </div>
      </div>
    </header>
  );
}
