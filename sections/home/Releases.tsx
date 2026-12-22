import Link from "next/link";
import { fill, formatDate, type Locale, type Translations } from "@/lib/i18n";
import type { Release } from "@/lib/release";
import Section from "@/components/Section";

interface ReleasesProps {
  locale: Locale;
  t: Translations;
  releases: Release[];
  comingNext: string | null;
}

const SHOWN = 6;

// The last releases from the live changelog, each with what it leads with.
export default function Releases({ locale, t, releases, comingNext }: ReleasesProps) {
  const h = t.home;
  const shown = releases.slice(0, SHOWN);
  const since = shown[shown.length - 1]?.date;
  const title = since
    ? fill(h.releasesTitle, { n: shown.length, date: formatDate(since, locale) })
    : h.releasesTitleRecent;

  return (
    <Section id="releases" n="07" label={h.releasesLabel} tone="alt">
      <h2>{title}</h2>
      <p className="mp-sec-lead">{h.releasesLead}</p>
      <table className="mp-rel">
        <tbody>
          {shown.map((release) => {
            const lead = release.items.filter((item) => item.highlight);
            const items = (lead.length ? lead : release.items).slice(0, 4);
            return (
              <tr key={release.version}>
                <td>{release.version}</td>
                <td>{release.date ? formatDate(release.date, locale) : ""}</td>
                <td>{items.map((item) => item.title).join(" · ")}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mp-next">
        {comingNext && (
          <>
            <b>{h.comingNext}</b>
            {comingNext} ·{" "}
          </>
        )}
        <Link href={`/${locale}/changelog`}>{h.fullChangelog}</Link>
      </p>
    </Section>
  );
}
