import type { Locale, Translations } from "@/lib/i18n";
import { formatCount, writeExtensions } from "@/lib/format-chips";
import { LANGUAGES } from "@/lib/languages";

interface ReadoutProps {
  locale: Locale;
  t: Translations;
}

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

// MacPacker in six numbers, then where it was recognized, as one quiet line.
// Encodings: UTF-8 and 21 legacy code pages (ArchiveNameEncoding in the app).
// Recognition checked 2026-11-03 (Trendshift) and 2026-11-19 (the lists).
export default function Readout({ locale, t }: ReadoutProps) {
  const h = t.home;
  const cells: [string, string][] = [
    [String(formatCount), h.rOpens],
    [String(writeExtensions.length), h.rCreates],
    ["22", h.rEncodings],
    ["256", h.rAes],
    [String(LANGUAGES.length), h.rLanguages],
    ["14.6+", h.rMacos],
  ];
  const zh = locale === "zh";

  return (
    <>
      <section className="mp-readout" aria-label={h.numbersLabel}>
        <div className="mp-wrap">
          {cells.map(([n, label]) => (
            <div className="mp-cell" key={label}>
              <div className="mp-n">{n}</div>
              <span className="mp-label">{label}</span>
            </div>
          ))}
        </div>
      </section>
      <p className="mp-wrap mp-trust">
        <span>
          <a href="https://trendshift.io/repositories/118621" {...external}>{h.trendshift}</a>
        </span>
        <span>
          <a href={zh ? "https://hellogithub.com/repository/sarensw/MacPacker" : "https://hellogithub.com/en/repository/sarensw/MacPacker"} {...external}>
            {h.helloGitHub}
          </a>
        </span>
        <span>
          <a href={zh ? "https://github.com/jaywcjlove/awesome-mac/blob/master/README-zh.md" : "https://github.com/jaywcjlove/awesome-mac"} {...external}>
            {h.awesomeMac}
          </a>
        </span>
      </p>
    </>
  );
}
