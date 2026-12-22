import type { CSSProperties } from "react";
import Link from "next/link";
import { fill, type Locale, type Translations } from "@/lib/i18n";
import { apps, bands, countSupport, rowCount } from "@/lib/compare";
import { extensionsByCategory, formatCount, writeExtensions } from "@/lib/format-chips";
import Section from "@/components/Section";
import { LabMark } from "@/components/icons";

interface FormatsProps {
  locale: Locale;
  t: Translations;
}

// What it opens: the five apps of the comparison as bars (rows of its matrix, the only
// unit they share), then every format of the registry by kind, and what it creates.
export default function Formats({ locale, t }: FormatsProps) {
  const h = t.home;
  const rows = rowCount();
  const reads = apps
    .map((app, i) => ({ id: app.id, name: `${app.name} ${app.version.split(" ")[0]}`, n: countSupport(bands, i).reads }))
    .sort((a, b) => b.n - a.n);
  const bar = (v: number) => ({ "--v": v, "--max": rows }) as CSSProperties;

  return (
    <Section id="formats" n="01" label={h.formatsLabel}>
      <h2>{fill(h.formatsTitle, { formats: formatCount })}</h2>
      <p className="mp-sec-lead">{h.formatsLead}</p>

      <div className="mp-bars" role="group" aria-label={h.barsLabel}>
        {reads.map((app) => (
          <div className={app.id === "macpacker" ? "mp-bar mp-me" : "mp-bar"} key={app.id}>
            <span className="mp-who">{app.name}</span>
            <span className="mp-track" aria-hidden="true">
              <i style={bar(app.n)} />
            </span>
            <span className="mp-val">{app.n}</span>
          </div>
        ))}
        <p className="mp-foot">
          {h.barsFoot} <Link href={`/${locale}/compare`}>{h.fullComparison}</Link>
        </p>
      </div>

      <table className="mp-fmt">
        <tbody>
          {extensionsByCategory.map((group) => (
            <tr key={group.key}>
              <th scope="row">
                {h[group.key]} <small>{group.extensions.length}</small>
              </th>
              <td>{group.extensions.join(" ")}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">
              {h.creates} <small>{writeExtensions.length}</small>
            </th>
            <td>{writeExtensions.join(" ")}</td>
          </tr>
          <tr>
            <th scope="row">{h.byContent}</th>
            <td className="mp-note">{h.byContentNote}</td>
          </tr>
        </tbody>
      </table>
      <p className="mp-foot">{h.formatsFoot}</p>

      <Link className="mp-stamp" href={`/${locale}/compatibilitylab`}>
        <LabMark />
        <b>CompatibilityLab</b>
        {fill(h.stamp, { formats: formatCount })}
      </Link>
    </Section>
  );
}
