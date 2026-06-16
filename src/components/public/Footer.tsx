import Link from "next/link";
import type { Category, City, SiteSettingsMap } from "@/types";

interface FooterProps {
  settings: SiteSettingsMap;
  cities: City[];
  categories: Category[];
}

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/attorneys", label: "Find Attorneys" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

/** Site footer with links, popular cities, and practice areas */
export function Footer({ settings, cities, categories }: FooterProps) {
  const siteName = settings.site_name || "Texas Attorney Finder";
  const description =
    settings.site_description ||
    "Find the best attorneys, lawyers and law firms in Texas.";

  const popularCities = cities.slice(0, 8);
  const practiceAreas = categories.slice(0, 8);

  return (
    <footer className="mt-auto border-t border-navy/10 bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg bg-gold">
                <span className="font-heading text-lg font-bold text-navy">TX</span>
              </div>
              <span className="font-heading text-lg font-semibold">{siteName}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/70">{description}</p>
            <p className="mt-4 text-xs leading-relaxed text-white/45">
              Texas Attorney Finder is an independent attorney directory for
              informational purposes only. We are not a law firm and do not
              provide legal advice. Always verify attorney credentials with the{" "}
              <a
                href="https://www.texasbar.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white/70"
              >
                State Bar of Texas
              </a>{" "}
              before hiring.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-gold">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular cities */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-gold">
              Popular Cities
            </h3>
            <ul className="mt-4 space-y-2">
              {popularCities.length > 0 ? (
                popularCities.map((city) => (
                  <li key={city.slug}>
                    <Link
                      href={`/city/${city.slug}`}
                      className="text-sm text-white/70 hover:text-white"
                    >
                      {city.name}
                      {city.attorney_count > 0 && (
                        <span className="ml-1 text-white/40">({city.attorney_count})</span>
                      )}
                    </Link>
                  </li>
                ))
              ) : (
                ["Houston", "Dallas", "Austin", "San Antonio"].map((name) => (
                  <li key={name}>
                    <span className="text-sm text-white/70">{name}</span>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Practice areas */}
          <div>
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-gold">
              Practice Areas
            </h3>
            <ul className="mt-4 space-y-2">
              {practiceAreas.length > 0 ? (
                practiceAreas.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/category/${category.slug}`}
                      className="text-sm text-white/70 hover:text-white"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                ["Personal Injury", "Family Law", "Criminal Defense"].map((name) => (
                  <li key={name}>
                    <span className="text-sm text-white/70">{name}</span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <p className="text-sm text-white/50">
            © {new Date().getFullYear()} {siteName}. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <Link href="/privacy-policy" className="text-white/60 hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/disclaimer" className="text-white/60 hover:text-white">
              Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
