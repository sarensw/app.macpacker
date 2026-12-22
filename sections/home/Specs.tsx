import Link from "next/link";
import { fill, type Locale, type Translations } from "@/lib/i18n";
import { extensionCount, formatCount, writeExtensions } from "@/lib/format-chips";
import { LANGUAGES } from "@/lib/languages";
import Section from "@/components/Section";

interface SpecsProps {
  locale: Locale;
  t: Translations;
  /** the command-line tool is in a beta, not a release yet */
  cliBeta: boolean;
}

// The data sheet: every count from the registry, the languages from lib/languages.ts.
export default function Specs({ locale, t, cliBeta }: SpecsProps) {
  const h = t.home;
  const counts = { formats: formatCount, extensions: extensionCount, writes: writeExtensions.length };
  const rows = [
    [h.sOpens, fill(h.sOpensVal, counts)],
    [h.sCreates, fill(h.sCreatesVal, counts)],
    [h.sEdits, h.sEditsVal],
    [h.sTests, h.sTestsVal],
    [h.sEngines, h.sEnginesVal],
    [h.sNames, h.sNamesVal],
    [h.sSystem, h.sSystemVal],
    [h.sCli, h.sCliVal],
    [h.sRequires, h.sRequiresVal],
    [h.sInstall, h.sInstallVal],
    [h.sLicense, h.sLicenseVal],
  ];

  return (
    <Section id="specs" n="08" label={h.specsTitle}>
      <h2>{h.specsTitle}</h2>
      <dl className="mp-specs">
        {rows.map(([dt, dd]) => (
          <div key={dt}>
            <dt>{dt}</dt>
            <dd>
              {dd}
              {dt === h.sCli && cliBeta && <> <b className="mp-tag">{h.cliBeta}</b></>}
            </dd>
          </div>
        ))}
        <div className="mp-wide">
          <dt>{h.sLanguages}</dt>
          <dd>
            {fill(h.sLanguagesVal, { n: LANGUAGES.length })}
            <ul className="mp-langs">
              {LANGUAGES.map(([lang, , name]) => (
                <li key={lang} lang={lang}>
                  {name}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      <p className="mp-foot">
        <Link href={`/${locale}/docs`}>{h.allFormats}</Link>
      </p>
    </Section>
  );
}
