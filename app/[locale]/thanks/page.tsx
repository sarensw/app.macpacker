import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isValidLocale, getTranslations } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// "Thank you" in every language the app speaks (its Localizable.xcstrings).
const THANKS: [lang: string, word: string][] = [
  ["en", "Thank you"], ["de", "Danke"], ["fr", "Merci"], ["es-MX", "Gracias"],
  ["zh-Hans", "谢谢"], ["ja", "ありがとう"], ["ko", "감사합니다"], ["it", "Grazie"],
  ["pt-BR", "Obrigado"], ["nl", "Bedankt"], ["pl", "Dziękuję"], ["cs", "Děkuji"],
  ["uk", "Дякую"], ["ru", "Спасибо"], ["tr", "Teşekkürler"], ["el", "Ευχαριστώ"],
  ["ar", "شكرًا"], ["fa", "متشکرم"], ["hi", "धन्यवाद"], ["vi", "Cảm ơn"],
  ["ca", "Gràcies"], ["no", "Takk"], ["zh-TW", "謝謝"],
];

// Material's "favorite" heart
const Heart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const t = await getTranslations(locale);

  return {
    ...pageMetadata({ locale, path: "/thanks", title: t.thanks.metaTitle, description: t.thanks.lead }),
    // Where PayPal sends donors back to. Nothing for search to find.
    robots: { index: false, follow: true },
  };
}

export default async function ThanksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const t = await getTranslations(locale);
  const s = t.thanks;
  const home = `/${locale}`;

  return (
    <>
      <Header locale={locale} t={t} />

      <main id="main-content" className="b-page">
        <section className="b-wrap">
          <div className="b-tile b-free b-thanks">
            <div className="b-thanks-icon">
              <Image className="b-icon" src="/logo.png" alt="" width={77} height={77} priority />
              <Heart />
              <Heart />
              <Heart />
              <Heart />
            </div>
            <h1>{s.title}</h1>
            {/* two copies, so the line can drift forever without a seam */}
            <div className="b-thanks-words" aria-hidden="true">
              <p>
                {[...THANKS, ...THANKS].map(([lang, word], i) => (
                  <span key={i} lang={lang}>{word}</span>
                ))}
              </p>
            </div>
            <p className="b-lede">{s.lead}</p>
            <figure className="b-thanks-note">
              <blockquote>
                <p>{s.note}</p>
              </blockquote>
              <figcaption>
                <b>{s.signName}</b>
                {s.signRole}
              </figcaption>
            </figure>
            <div className="b-support-actions">
              <Link className="b-btn" href={home}>{s.back}</Link>
              <Link className="b-btn b-btn-outline" href={`${home}/changelog`}>{s.news}</Link>
            </div>
          </div>
        </section>
      </main>

      <Footer locale={locale} t={t} />
    </>
  );
}
