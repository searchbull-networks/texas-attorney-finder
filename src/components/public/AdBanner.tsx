"use client";

import { useEffect } from "react";
import type { SiteSettingsMap } from "@/types";

type AdPosition = "header" | "sidebar" | "infeed";

interface AdBannerProps {
  settings: SiteSettingsMap;
  position: AdPosition;
  className?: string;
}

const SLOT_KEYS: Record<AdPosition, keyof SiteSettingsMap> = {
  header: "adsense_slot_header",
  sidebar: "adsense_slot_sidebar",
  infeed: "adsense_slot_infeed",
};

const LABELS: Record<AdPosition, string> = {
  header: "Header Ad",
  sidebar: "Sidebar Ad",
  infeed: "In-Feed Ad",
};

/**
 * Google AdSense ad unit. Shows a styled placeholder when AdSense
 * is not configured in site_settings yet.
 */
export function AdBanner({ settings, position, className = "" }: AdBannerProps) {
  const adsenseId = settings.adsense_id;
  const slotId = settings[SLOT_KEYS[position]];

  useEffect(() => {
    if (!adsenseId || !slotId) return;

    try {
      // @ts-expect-error — AdSense global
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blocker or script not loaded
    }
  }, [adsenseId, slotId]);

  if (!adsenseId || !slotId) {
    return (
      <div
        className={`flex min-h-[90px] items-center justify-center rounded-lg border border-dashed border-muted-foreground/25 bg-muted/40 px-4 text-center text-xs text-muted-foreground ${className}`}
        aria-hidden
      >
        {LABELS[position]} — configure AdSense in admin settings
      </div>
    );
  }

  return (
    <div className={className}>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={adsenseId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
