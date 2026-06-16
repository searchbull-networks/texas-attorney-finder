"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  BookOpen,
  Home,
  MapPin,
  Menu,
  Search,
  Users,
  X,
} from "lucide-react";
import { SearchBar } from "@/components/public/SearchBar";
import type { Category, City, SiteSettingsMap } from "@/types";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/attorneys", label: "Find Attorneys", icon: Users },
  { href: "/attorneys?tab=cities", label: "Cities", icon: MapPin },
  { href: "/attorneys?tab=areas", label: "Practice Areas", icon: BookOpen },
];

const TOP_BAR_ITEMS = [
  {
    icon: MapPin,
    label: "Serving All 254 Counties Across Texas",
  },
  {
    icon: BadgeCheck,
    label: "10,000+ Verified Attorney Listings",
  },
  {
    icon: Search,
    label: "Free to Search & Contact",
  },
] as const;

interface HeaderProps {
  settings: SiteSettingsMap;
  cities: City[];
  categories: Category[];
}

/** Sticky site header with navigation, search, and mobile menu */
export function Header({ settings, cities, categories }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const siteName = settings.site_name || "Texas Attorney Finder";

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-white/95 shadow-sm backdrop-blur-md">
      {/* Top trust bar */}
      <div className="border-b border-navy-dark/20 bg-navy text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-4 py-2 sm:gap-x-4">
          {TOP_BAR_ITEMS.map((item, index) => (
            <div key={item.label} className="flex items-center gap-3">
              {index > 0 && (
                <span
                  className="hidden text-gold/50 sm:inline"
                  aria-hidden="true"
                >
                  |
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium sm:text-xs">
                <item.icon className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top row: logo + nav + hamburger */}
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-navy">
              <span className="font-heading text-lg font-bold text-gold">TX</span>
            </div>
            <span className="hidden font-heading text-lg font-semibold text-navy sm:inline">
              {siteName}
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-navy"
              >
                <link.icon className="size-4 shrink-0" aria-hidden="true" />
                {link.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-border lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {/* Search bar — desktop */}
        <div className="hidden border-t border-border/50 py-3 lg:block">
          <SearchBar cities={cities} categories={categories} />
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-border bg-white px-4 py-4 lg:hidden">
          <nav className="mb-4 flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-navy hover:bg-surface"
                onClick={() => setMobileOpen(false)}
              >
                <link.icon className="size-4 shrink-0 text-gold" aria-hidden="true" />
                {link.label}
              </Link>
            ))}
          </nav>
          <SearchBar cities={cities} categories={categories} />
        </div>
      )}
    </header>
  );
}
