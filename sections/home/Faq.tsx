import type { Translations } from "@/lib/i18n";
import Section from "@/components/Section";

// Homepage FAQ: visible Q&A plus matching FAQPage JSON-LD. The questions are
// phrased the way people (and AI answer engines) actually ask them, and each
// answer is self-contained so it can be cited on its own.
export default function Faq({ t }: { t: Translations }) {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <Section id="faq" n="09" label={t.faq.eyebrow} tone="alt">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <h2>{t.faq.title}</h2>
      <div className="mp-faq">
        {t.faq.items.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
