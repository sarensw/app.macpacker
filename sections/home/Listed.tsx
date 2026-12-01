import type { Translations } from "@/lib/i18n";

interface Directory {
  name: string;
  href: string;
  badge?: { src: string; alt: string; width: number; height: number };
}

// Directories that list MacPacker in return for a link back. The link has to stay a plain
// one: never rel="nofollow", "ugc" or "sponsored". Badges are local copies, so a visitor's
// browser never contacts the directory. To add one: a line here, its badge in /img/badges.
const DIRECTORIES: Directory[] = [
  // CurlShip's bot checks https://macpacker.app/ hourly. Any plain link counts, their badge is optional.
  { name: "CurlShip", href: "https://curlship.com" },
  // TryMacApps wants its badge on the landing page before it takes the listing.
  {
    name: "TryMacApps",
    href: "https://www.trymacapps.com",
    badge: { src: "/img/badges/trymacapps.png", alt: "Featured on TryMacApps", width: 200, height: 67 },
  },
];

const external = { target: "_blank", rel: "noopener" } as const;

export default function Listed({ t }: { t: Translations }) {
  const lead = t.home.directoriesLead;

  return (
    <section className="b-wrap b-listed" aria-label={lead}>
      <p className="b-press">
        <span>{lead}</span>
        {DIRECTORIES.filter((d) => !d.badge).map((d) => (
          <a key={d.name} href={d.href} {...external}>{d.name}</a>
        ))}
      </p>
      <div className="b-awards">
        {DIRECTORIES.map(
          (d) =>
            d.badge && (
              <a key={d.name} href={d.href} {...external}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the directory's own badge, served as-is */}
                <img {...d.badge} alt={d.badge.alt} loading="lazy" />
              </a>
            ),
        )}
      </div>
    </section>
  );
}
