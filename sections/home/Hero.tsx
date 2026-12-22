import Image from "next/image";
import { fill, type Locale, type Translations } from "@/lib/i18n";
import { downloadEvent } from "@/lib/analytics";
import { extensionCount, formatCount, writeExtensions } from "@/lib/format-chips";
import { APP_STORE_BADGE, APP_STORE_URL, REPO_URL } from "@/lib/links";
import BrewCopyButton from "@/components/client/BrewCopyButton";

interface HeroProps {
  locale: Locale;
  t: Translations;
  version: string;
  dmgUrl: string;
  stars: number | null;
  /** the command-line tool is in a beta, not a release yet */
  cliBeta: boolean;
}

// On the lab's graph paper, at night: free and open source above the claim, the
// claim, the ways to install, and the window with the command line in front of it.
export default function Hero({ locale, t, version, dmgUrl, stars, cliBeta }: HeroProps) {
  const h = t.home;

  return (
    <div className="mp-hero-bg">
      <section className="mp-wrap mp-hero">
        <div>
          <a className="mp-oss" href={REPO_URL} target="_blank" rel="noopener noreferrer">
            <span className="mp-sq" aria-hidden="true" />
            <b>{t.hero.eyebrowFree}</b>
            <span>GPL-3.0</span>
            {stars !== null && <span>{fill(h.stars, { n: stars.toLocaleString(locale === "zh" ? "zh-CN" : "en-US") })}</span>}
          </a>
          <h1>{t.hero.title}</h1>
          <p className="mp-lead">
            {fill(t.hero.sub, { formats: formatCount, extensions: extensionCount, writes: writeExtensions.length })}
          </p>
          <div className="mp-cta">
            <BrewCopyButton command={t.hero.brewCommand} copyLabel={t.hero.copy} copiedLabel={t.hero.copied} onDark />
            <a className={`mp-btn ${downloadEvent("dmg")}`} href={dmgUrl}>
              {h.dmg}
            </a>
            <a className={`appstore-badge ${downloadEvent("appstore")}`} href={APP_STORE_URL}>
              {/* eslint-disable-next-line @next/next/no-img-element -- Apple's badge, served as-is */}
              <img src={APP_STORE_BADGE[locale].src} alt={h.appStoreAlt} width={APP_STORE_BADGE[locale].width} height={40} />
            </a>
          </div>
          <p className="mp-meta">
            <span>v{version}</span>
            <span>{h.noKey}</span>
            <span>{h.noAccount}</span>
            <span>{h.noData}</span>
          </p>
        </div>

        <div className="mp-shot">
          {/* the English capture on both locales, like every screenshot on the site */}
          <div className="mp-win">
            <Image
              src="/img/en/stage-window.webp"
              alt={h.screenshotAlt}
              width={2338}
              height={1463}
              sizes="(min-width: 1200px) 640px, (min-width: 980px) 55vw, 92vw"
              priority
              unoptimized
            />
          </div>
          {/* the tool's own output: it speaks English only, like git or 7zz */}
          <div className="mp-term">
            <div className="mp-term-bar">
              <i /><i /><i />
              <span>zsh</span>
              {cliBeta && <b className="mp-tag">{h.cliBeta}</b>}
            </div>
            <pre>
              <span className="mp-t-p">~ $</span> <span className="mp-t-c">macpacker test ~/Deliveries/*</span>
              {"\n"}release-1.4.0.zip: <span className="mp-t-ok">OK</span>
              {"\n"}fixtures.7z: <span className="mp-t-ok">OK</span>
              {"\n"}backup-2019.7z: <span className="mp-t-bad">DAMAGED</span>
              {"\n"}  damaged:   IMG_2231.jpg
              {"\n"}Install.dmg: <span className="mp-t-bad">DAMAGED</span>
              {"\n"}  archive:   checksum
              {"\n"}<span className="mp-t-p">~ $</span> <span className="mp-t-c">echo $?</span>
              {"\n"}<span className="mp-t-dim">2</span>
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
