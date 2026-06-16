"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter, usePathname } from "next/navigation";
import { LogOut, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/listings": "All Listings",
  "/admin/listings/import": "Import CSV",
  "/admin/categories": "Categories",
  "/admin/categories/new": "Add Category",
  "/admin/seo": "SEO Settings",
  "/admin/analytics": "Analytics",
  "/admin/adsense": "Google AdSense",
  "/admin/sitemap": "Sitemap Generator",
  "/admin/indexnow": "IndexNow",
  "/admin/ads-txt": "Ads.txt Manager",
  "/admin/api-settings": "API Settings",
  "/admin/settings": "Site Settings",
};

function getPageTitle(pathname: string): string {
  if (pathname.startsWith("/admin/listings/") && pathname !== "/admin/listings/import") {
    return "Edit Listing";
  }
  if (pathname.startsWith("/admin/categories/") && pathname !== "/admin/categories/new") {
    return "Edit Category";
  }
  return PAGE_TITLES[pathname] ?? "Admin";
}

interface AdminHeaderProps {
  userEmail?: string | null;
}

export function AdminHeader({ userEmail }: AdminHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6">
      <h1 className="font-heading text-xl font-semibold text-navy">{title}</h1>
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          render={<a href="/" target="_blank" rel="noopener noreferrer" />}
        >
          <ExternalLink className="size-4" />
          View Site
        </Button>
        {userEmail && (
          <span className="hidden text-sm text-muted-foreground sm:inline">
            {userEmail}
          </span>
        )}
        <Button variant="ghost" size="sm" onClick={() => void handleLogout()}>
          <LogOut className="size-4" />
          Logout
        </Button>
      </div>
    </header>
  );
}
