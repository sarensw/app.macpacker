import Image from "next/image";
import Link from "next/link";
import type { Locale, Translations } from "@/lib/i18n";
import { REPO_URL } from "@/lib/links";

interface FooterProps {
  locale: Locale;
  t: Translations;
}

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function Footer({ locale, t }: FooterProps) {
  const home = `/${locale}`;
  const { links, sections } = t.footer;
  const compare = [
    ["keka", links.vsKeka],
    ["the-unarchiver", links.vsUnarchiver],
    ["betterzip", links.vsBetterZip],
    ["7-zip", links.vsSevenZip],
    ["", links.compareAll],
  ] as const;

  return (
    <footer className="mp-footer">
      <div className="mp-wrap mp-cols">
        <div>
          <Link href={home} className="mp-brand">
            <Image src="/logo.png" alt="" width={26} height={26} />
            MacPacker
          </Link>
          <p className="mp-small">{t.footer.tagline}</p>
        </div>

        <div className="mp-fcol">
          <span className="mp-fhead">{sections.product}</span>
          <Link href={`${home}#formats`}>{links.formats}</Link>
          <Link href={`${home}#integrity`}>{links.integrity}</Link>
          <Link href={`${home}#automation`}>{links.automation}</Link>
          <Link href={`${home}/compatibilitylab`}>{t.nav.lab}</Link>
          <Link href={`${home}/docs`}>{links.docs}</Link>
          <Link href={`${home}/changelog`}>{t.nav.changelog}</Link>
          <Link href={`${home}/blog`}>{links.blog}</Link>
        </div>

        <div className="mp-fcol">
          <span className="mp-fhead">{sections.compare}</span>
          {compare.map(([slug, label]) => (
            <Link key={label} href={`${home}/compare${slug ? `/${slug}` : ""}`}>
              {label}
            </Link>
          ))}
        </div>

        <div className="mp-fcol">
          <span className="mp-fhead">{sections.openSource}</span>
          <a href={REPO_URL} {...external}>{links.github}</a>
          <a href={`${REPO_URL}/issues`} {...external}>{links.reportBug}</a>
          <Link href={`${home}#support`}>{links.donate}</Link>
          <a href="https://poeditor.com/join/project/J2Qq2SUzYr" {...external}>{links.translate}</a>
          <Link href={`${home}/press`}>{links.press}</Link>
        </div>

        <div className="mp-fcol">
          <span className="mp-fhead">{sections.legal}</span>
          <Link href={`${home}/privacy`}>{links.privacy}</Link>
          <Link href={`${home}/imprint`}>{links.imprint}</Link>
        </div>
      </div>

      <div className="mp-wrap mp-copyright">
        © {new Date().getFullYear()}{" "}
        <a href="https://sarensw.com" {...external}>
          {t.footer.author}
        </a>{" "}
        · {t.footer.madeFor} · GPL-3.0
      </div>
    </footer>
  );
}
