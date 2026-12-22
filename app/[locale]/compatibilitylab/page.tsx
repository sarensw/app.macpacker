import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fill, formatDate, getTranslations, isValidLocale, locales } from "@/lib/i18n";
import { formatCount } from "@/lib/format-chips";
import { CORPUS, CORPUS_REST, LAB, MAKERS, OPEN_REQUESTS, SHIPPED } from "@/lib/lab";
import { inquiryEvent } from "@/lib/analytics";
import { INQUIRY_EMAIL, REPO_URL, issueUrl } from "@/lib/links";
import { pageMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Section from "@/components/Section";
import RichText from "@/components/RichText";
import { LabMark } from "@/components/icons";

export const revalidate = 3600;

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const t = await getTranslations(locale);
  return pageMetadata({
    locale,
    path: "/compatibilitylab",
    title: t.lab.metaTitle,
    description: fill(t.lab.metaDescription, { archives: LAB.archives }),
  });
}

const OFFERS = ["format", "codec", "brand", "archives"] as const;
const external = { target: "_blank", rel: "noopener noreferrer" } as const;

// CompatibilityLab: where MacPacker's formats are tested, and where people and companies
// ask for format work. An offer with its evidence, ending in an inquiry by e-mail.
export default async function CompatibilityLabPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const t = await getTranslations(locale);
  const l = t.lab;
  const number = (n: number) => n.toLocaleString(locale === "zh" ? "zh-CN" : "en-US");
  const readout: [ReactNode, string][] = [
    [number(LAB.archives), l.rArchives],
    [<>{formatCount}<small>/{formatCount}</small></>, l.rFormats],
    [`${number(LAB.tests)}+`, l.rTests],
    [String(LAB.codePages), l.rCodePages],
    [String(LAB.encrypted), l.rEncrypted],
    [String(LAB.damaged), l.rDamaged],
  ];
  const most = CORPUS[0].count;
  const bar = (v: number) => ({ "--v": v, "--max": most }) as CSSProperties;
  const mailto = `mailto:${INQUIRY_EMAIL}?subject=${encodeURIComponent(l.mailSubject)}`;

  return (
    <>
      <a href="#main-content" className="skip-link">
        {locale === "zh" ? "跳到主要内容" : "Skip to main content"}
      </a>

      <Header locale={locale} t={t} current="lab" />

      <main id="main-content" className="mp-page">
        {/* ─── HERO ─── */}
        <section className="mp-lab-hero mp-paper">
          <div className="mp-wrap">
            <span className="mp-labname">
              <LabMark />
              CompatibilityLab
            </span>
            <span className="mp-by">{l.by}</span>
            <h1>{l.title}</h1>
            <p className="mp-lead">{fill(l.lead, { archives: number(LAB.archives), tests: number(LAB.tests) })}</p>
            <div className="mp-cta">
              <a className="mp-btn" href="#inquiry">
                {l.inquiryCta}
              </a>
              <a className="mp-btn mp-ghost" href="#offers">
                {l.offersLabel}
              </a>
            </div>
            <p className="mp-meta">
              <span>{l.metaPublic}</span>
              <span>{l.metaPrivate}</span>
              <span>{l.metaSince}</span>
            </p>
          </div>
        </section>

        {/* ─── IN NUMBERS ─── */}
        <section className="mp-readout" aria-label={l.numbersLabel}>
          <div className="mp-wrap">
            {readout.map(([n, label]) => (
              <div className="mp-cell" key={label}>
                <div className="mp-n">{n}</div>
                <span className="mp-label">{label}</span>
              </div>
            ))}
          </div>
        </section>
        <p className="mp-wrap mp-foot mp-readout-foot">{fill(l.counted, { date: formatDate(LAB.counted, locale) })}</p>

        <Section id="offers" n="01" label={l.offersSec}>
          <h2>{l.offersTitle}</h2>
          <p className="mp-sec-lead">{l.offersLead}</p>
          <div className="mp-steps">
            {OFFERS.map((id) => (
              <div className="mp-step" key={id}>
                <span className="mp-label">{l.offers[id].for}</span>
                <h3>{l.offers[id].title}</h3>
                <p>{l.offers[id].body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="how" n="02" label={l.howSec} tone="alt">
          <h2>{l.howTitle}</h2>
          <dl className="mp-spec">
            {l.how.map(({ dt, dd }) => (
              <div key={dt}>
                <dt>{dt}</dt>
                <dd>{dd}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="shipped" n="03" label={l.shippedSec}>
          <h2>{l.shippedTitle}</h2>
          <p className="mp-sec-lead">{l.shippedLead}</p>
          <table className="mp-fid">
            <thead>
              <tr>
                <th scope="col">{l.colRequest}</th>
                <th scope="col">{l.colAsked}</th>
                <th scope="col">{l.colClosed}</th>
                <th scope="col">{l.colIssue}</th>
              </tr>
            </thead>
            <tbody>
              {SHIPPED.map((s) => (
                <tr key={s.issue}>
                  <td>{l.shipped[s.key]}</td>
                  <td className="mp-date">{formatDate(s.asked, locale)}</td>
                  <td className="mp-date">{formatDate(s.closed, locale)}</td>
                  <td>
                    <a href={issueUrl(s.issue)} {...external}>
                      #{s.issue}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mp-foot">
            <RichText text={fill(l.openRequests, { dar: issueUrl(OPEN_REQUESTS.dar), esd: issueUrl(OPEN_REQUESTS.esd) })} />
          </p>
        </Section>

        <Section id="inside" n="04" label={l.insideSec} tone="alt">
          <h2>{l.insideTitle}</h2>
          <p className="mp-sec-lead">{l.insideLead}</p>
          <ul className="mp-corpus">
            {CORPUS.map(({ dir, count }) => (
              <li key={dir}>
                <span className="mp-dir">{dir}/</span>
                <span className="mp-cnt">{count}</span>
                <span className="mp-what" style={bar(count)}>
                  {l.corpus[dir]}
                </span>
              </li>
            ))}
            <li>
              <span className="mp-dir">{fill(l.moreFolders, { n: CORPUS_REST.folders })}</span>
              <span className="mp-cnt">{CORPUS_REST.count}</span>
              <span className="mp-what" style={bar(0)}>
                {l.corpusRest}
              </span>
            </li>
          </ul>
          <p className="mp-makers" aria-label={l.makersLabel}>
            {MAKERS.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </p>
        </Section>

        <Section id="private" n="05" label={l.privateSec}>
          <h2>{l.privateTitle}</h2>
          <p className="mp-sec-lead">{l.privateLead}</p>
          <div className="mp-two">
            <div>
              <h3>{l.publicHead}</h3>
              <ul>
                {l.publicList.map((item) => (
                  <li key={item}>
                    <RichText text={fill(item, { repo: REPO_URL })} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>{l.privateHead}</h3>
              <ul>
                {l.privateList.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        <Section id="inquiry" n="06" label={l.inquirySec} tone="alt">
          <h2>{l.inquiryTitle}</h2>
          <p className="mp-sec-lead">{fill(l.inquiryLead, { email: INQUIRY_EMAIL })}</p>
          <span className="mp-label">{l.askLabel}</span>
          <ul className="mp-ask">
            {l.ask.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="mp-cta">
            <a className={`mp-btn ${inquiryEvent}`} href={mailto}>
              {l.mailCta}
            </a>
          </div>
          <p className="mp-foot">
            <RichText text={fill(l.inquiryFoot, { issues: `${REPO_URL}/issues` })} />
          </p>
        </Section>
      </main>

      <Footer locale={locale} t={t} />
    </>
  );
}
