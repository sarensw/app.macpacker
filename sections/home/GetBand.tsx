import type { Locale, Translations } from "@/lib/i18n";
import { downloadEvent } from "@/lib/analytics";
import { APP_STORE_BADGE, APP_STORE_URL, RELEASES_URL } from "@/lib/links";
import BrewCopyButton from "@/components/client/BrewCopyButton";

interface GetBandProps {
  locale: Locale;
  t: Translations;
  dmgUrl: string;
  zipUrl: string;
}

// The page closes where the header's Download button points: every way to get the app.
export default function GetBand({ locale, t, dmgUrl, zipUrl }: GetBandProps) {
  const h = t.home;
  const badge = APP_STORE_BADGE[locale];

  return (
    <section id="get" className="mp-wrap mp-get">
      <span className="mp-label">{h.getLabel}</span>
      <h2>{h.getTitle}</h2>
      <div className="mp-cta">
        <BrewCopyButton command={t.hero.brewCommand} copyLabel={t.hero.copy} copiedLabel={t.hero.copied} />
        <a className={`mp-btn ${downloadEvent("dmg")}`} href={dmgUrl}>
          {h.dmg}
        </a>
        <a className={`mp-btn mp-ghost ${downloadEvent("zip")}`} href={zipUrl}>
          {t.hero.zipCta}
        </a>
        <a
          className={`mp-btn mp-ghost ${downloadEvent("github")}`}
          href={RELEASES_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {h.githubReleases}
        </a>
        <a className={`appstore-badge ${downloadEvent("appstore")}`} href={APP_STORE_URL}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Apple's badge, served as-is */}
          <img src={badge.src} alt={h.appStoreAlt} width={badge.width} height={40} />
        </a>
      </div>
      <p className="mp-meta">
        <span>{h.free}</span>
        <span>GPL-3.0</span>
        <span>{h.requires}</span>
        <span>{h.storeNote}</span>
      </p>
    </section>
  );
}
