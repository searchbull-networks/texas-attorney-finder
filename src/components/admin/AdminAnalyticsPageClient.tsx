"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { ExternalLink } from "lucide-react";

const LINKS = [
  { name: "Google Analytics", url: "https://analytics.google.com" },
  { name: "Google Search Console", url: "https://search.google.com/search-console" },
  { name: "Bing Webmaster Tools", url: "https://www.bing.com/webmasters" },
];

export function AdminAnalyticsPageClient({
  initialSettings,
}: {
  initialSettings: Record<string, string>;
}) {
  return (
    <div className="space-y-6">
      <SettingsForm initialSettings={initialSettings}>
        {({ settings, update }) => (
          <div className="max-w-2xl space-y-6 rounded-xl border bg-white p-6">
            <div className="space-y-2">
              <Label>Google Analytics 4 Measurement ID</Label>
              <Input
                value={settings.ga_id ?? ""}
                onChange={(e) => update("ga_id", e.target.value)}
                placeholder="G-XXXXXXXXXX"
              />
            </div>

            <div className="space-y-2">
              <Label>Google Search Console HTML Tag</Label>
              <Textarea
                rows={2}
                value={settings.google_search_console ?? ""}
                onChange={(e) => update("google_search_console", e.target.value)}
                placeholder='<meta name="google-site-verification" content="..." />'
              />
            </div>

            <div className="space-y-2">
              <Label>Bing Webmaster Verification Meta Tag</Label>
              <Textarea
                rows={2}
                value={settings.bing_webmaster ?? ""}
                onChange={(e) => update("bing_webmaster", e.target.value)}
                placeholder='<meta name="msvalidate.01" content="..." />'
              />
            </div>

            <div className="rounded-lg bg-surface p-4">
              <p className="mb-2 text-sm font-medium text-navy">Head preview</p>
              <pre className="overflow-x-auto text-xs text-muted-foreground">
                {settings.ga_id && `{ GA4: ${settings.ga_id} }\n`}
                {settings.google_search_console}
                {"\n"}
                {settings.bing_webmaster}
              </pre>
            </div>
          </div>
        )}
      </SettingsForm>

      <div className="flex flex-wrap gap-3">
        {LINKS.map((link) => (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-navy underline hover:text-gold"
          >
            {link.name}
            <ExternalLink className="size-3" />
          </a>
        ))}
      </div>
    </div>
  );
}
