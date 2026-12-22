import { notFound } from "next/navigation";
import { isValidLocale, getTranslations } from "@/lib/i18n";
import { getReleaseData, isAtLeast } from "@/lib/release";
import { getStars } from "@/lib/links";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Hero from "@/sections/home/Hero";
import Readout from "@/sections/home/Readout";
import Roles from "@/sections/home/Roles";
import Formats from "@/sections/home/Formats";
import Integrity from "@/sections/home/Integrity";
import Automation from "@/sections/home/Automation";
import Fidelity from "@/sections/home/Fidelity";
import LabTeaser from "@/sections/home/LabTeaser";
import OpenSource from "@/sections/home/OpenSource";
import Releases from "@/sections/home/Releases";
import Specs from "@/sections/home/Specs";
import Faq from "@/sections/home/Faq";
import GetBand from "@/sections/home/GetBand";
import Listed from "@/sections/home/Listed";

export const revalidate = 3600;

// The command-line tool ships with 1.5.0; until then the page tags it as a beta.
const CLI_VERSION = "1.5.0";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const [t, release, stars] = await Promise.all([getTranslations(locale), getReleaseData(locale), getStars()]);
  const cliBeta = !isAtLeast(release.latestVersion, CLI_VERSION);

  return (
    <>
      <a href="#main-content" className="skip-link">
        {locale === "zh" ? "跳到主要内容" : "Skip to main content"}
      </a>

      <Header locale={locale} t={t} />

      <main id="main-content" className="mp-page">
        <Hero
          locale={locale}
          t={t}
          version={release.latestVersion}
          dmgUrl={release.latestDmgUrl}
          stars={stars}
          cliBeta={cliBeta}
        />
        <Readout locale={locale} t={t} />
        <Roles t={t} />
        <Formats locale={locale} t={t} />
        <Integrity t={t} />
        <Automation t={t} cliBeta={cliBeta} />
        <Fidelity t={t} />
        <LabTeaser locale={locale} t={t} />
        <OpenSource locale={locale} t={t} />
        <Releases locale={locale} t={t} releases={release.releases} comingNext={release.comingNext} />
        <Specs locale={locale} t={t} cliBeta={cliBeta} />
        <Faq t={t} />
        <GetBand locale={locale} t={t} dmgUrl={release.latestDmgUrl} zipUrl={release.latestZipUrl} />
        <Listed t={t} />
      </main>

      <Footer locale={locale} t={t} />
    </>
  );
}
