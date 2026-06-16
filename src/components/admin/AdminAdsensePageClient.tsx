"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { SettingsForm } from "@/components/admin/SettingsForm";

const AD_PLACEMENTS = [
  { key: "adsense_slot_header", label: "Header Banner", pages: "All public pages (top of content)" },
  { key: "adsense_slot_sidebar", label: "Sidebar", pages: "/attorneys, /city/*, /category/*, listing pages" },
  { key: "adsense_slot_infeed", label: "In-Feed", pages: "Attorney listing profile pages" },
  { key: "adsense_slot_footer", label: "Footer", pages: "All public pages (future placement)" },
];

export function AdminAdsensePageClient({
  initialSettings,
}: {
  initialSettings: Record<string, string>;
}) {
  return (
    <SettingsForm initialSettings={initialSettings}>
      {({ settings, update }) => (
        <div className="max-w-2xl space-y-6 rounded-xl border bg-white p-6">
          <div className="space-y-2">
            <Label>AdSense Publisher ID</Label>
            <Input
              value={settings.adsense_id ?? ""}
              onChange={(e) => update("adsense_id", e.target.value)}
              placeholder="ca-pub-XXXXXXXXXX"
            />
          </div>

          {AD_PLACEMENTS.map((slot) => (
            <div key={slot.key} className="space-y-1 border-t pt-4">
              <Label>{slot.label} Slot ID</Label>
              <Input
                value={settings[slot.key] ?? ""}
                onChange={(e) => update(slot.key, e.target.value)}
                placeholder="1234567890"
              />
              <p className="text-xs text-muted-foreground">Shows on: {slot.pages}</p>
            </div>
          ))}
        </div>
      )}
    </SettingsForm>
  );
}
