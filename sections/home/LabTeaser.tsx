import Link from "next/link";
import { fill, type Locale, type Translations } from "@/lib/i18n";
import { formatCount } from "@/lib/format-chips";
import { LAB } from "@/lib/lab";
import { issueUrl } from "@/lib/links";
import Section from "@/components/Section";
import RichText from "@/components/RichText";
import { LabMark } from "@/components/icons";

interface LabTeaserProps {
  locale: Locale;
  t: Translations;
}

const OFFERS = ["format", "codec", "brand", "archives"] as const;

// Where the format claims are tested, and what people and companies can ask for.
export default function LabTeaser({ locale, t }: LabTeaserProps) {
  const h = t.home;
  const offers = t.lab.offers;
  const lab = `/${locale}/compatibilitylab`;
  const number = (n: number) => n.toLocaleString(locale === "zh" ? "zh-CN" : "en-US");

  return (
    <Section id="lab" n="05" label="CompatibilityLab" tone="alt">
      <Link className="mp-labname mp-labname-lg" href={lab}>
        <LabMark />
        CompatibilityLab
      </Link>
      <h2>{t.lab.title}</h2>
      <p className="mp-sec-lead">{fill(h.labLead, { archives: number(LAB.archives) })}</p>
      <div className="mp-split">
        <div className="mp-facts">
          <div>
            <div className="mp-n">{fill(h.factFormatsN, { formats: formatCount })}</div>
            <p>{h.factFormats}</p>
          </div>
          <div>
            <div className="mp-n">{number(LAB.tests)}+</div>
            <p>{h.factTests}</p>
          </div>
          <div>
            <div className="mp-n">{h.factVms}</div>
            <p>{h.factVmsBody}</p>
          </div>
        </div>
        <div>
          <span className="mp-label">{t.lab.offersLabel}</span>
          <table className="mp-fid">
            <tbody>
              {OFFERS.map((id) => (
                <tr key={id}>
                  <td>{offers[id].title}</td>
                  <td>{offers[id].short}</td>
                  <td>{offers[id].for}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mp-foot">
            <RichText text={fill(h.labFoot, { i9: issueUrl(9), i41: issueUrl(41) })} />{" "}
            <Link href={`${lab}#shipped`}>{h.fullList}</Link>
          </p>
        </div>
      </div>
      <div className="mp-cta">
        <Link className="mp-btn" href={`${lab}#inquiry`}>
          {t.lab.inquiryCta}
        </Link>
        <Link className="mp-btn mp-ghost" href={lab}>
          {h.visitLab}
        </Link>
      </div>
    </Section>
  );
}
