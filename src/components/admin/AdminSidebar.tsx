"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  List,
  Upload,
  Search,
  BarChart3,
  DollarSign,
  Map,
  Zap,
  FileText,
  KeyRound,
  Settings,
  LogOut,
  Scale,
  Tag,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  {
    href: "/admin/listings",
    label: "Listings",
    icon: List,
    children: [
      { href: "/admin/listings", label: "All Listings" },
      { href: "/admin/listings/import", label: "Import CSV" },
    ],
  },
  { href: "/admin/categories", label: "Categories", icon: Tag },
  { href: "/admin/seo", label: "SEO Settings", icon: Search },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/adsense", label: "Google AdSense", icon: DollarSign },
  { href: "/admin/sitemap", label: "Sitemap", icon: Map },
  { href: "/admin/indexnow", label: "IndexNow", icon: Zap },
  { href: "/admin/ads-txt", label: "Ads.txt", icon: FileText },
  { href: "/admin/api-settings", label: "API Settings", icon: KeyRound },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [listingsOpen, setListingsOpen] = useState(
    pathname.startsWith("/admin/listings"),
  );

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r bg-navy text-white">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-gold">
          <Scale className="size-4 text-navy" />
        </div>
        <span className="font-heading text-sm font-semibold">Admin Panel</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV_ITEMS.map((item) => {
          if (item.children) {
            const isActive = pathname.startsWith(item.href);
            return (
              <div key={item.href}>
                <button
                  type="button"
                  onClick={() => setListingsOpen(!listingsOpen)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-white/10 text-gold"
                      : "text-white/70 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <item.icon className="size-4" />
                    {item.label}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-4 transition-transform",
                      listingsOpen && "rotate-180",
                    )}
                  />
                </button>
                {listingsOpen && (
                  <div className="ml-4 mt-1 space-y-1 border-l border-white/10 pl-3">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "block rounded-lg px-3 py-1.5 text-sm transition-colors",
                          pathname === child.href
                            ? "text-gold"
                            : "text-white/60 hover:text-white",
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-white/10 text-gold"
                  : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
