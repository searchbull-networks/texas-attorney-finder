"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SettingsForm } from "@/components/admin/SettingsForm";

interface AdminSeoPageProps {
  initialSettings: Record<string, string>;
}

export function AdminSeoPageClient({ initialSettings }: AdminSeoPageProps) {
  return (
    <SettingsForm initialSettings={initialSettings}>
      {({ settings, update }) => (
        <div className="max-w-2xl space-y-6 rounded-xl border bg-white p-6">
          <div className="space-y-2">
            <Label>Default Meta Title Template</Label>
            <Input
              value={settings.meta_title_template ?? "{name} | Texas Attorney Finder"}
              onChange={(e) => update("meta_title_template", e.target.value)}
              placeholder="{name} | Texas Attorney Finder"
            />
            <p className="text-xs text-muted-foreground">
              Use {"{name}"}, {"{city}"}, {"{category}"} as placeholders
            </p>
          </div>

          <div className="space-y-2">
            <Label>Default Meta Description Template</Label>
            <Textarea
              rows={3}
              value={settings.meta_description_template ?? ""}
              onChange={(e) => update("meta_description_template", e.target.value)}
              placeholder="Find {name} in {city}, Texas. Compare ratings and reviews."
            />
          </div>

          <div className="space-y-2">
            <Label>Robots.txt Content</Label>
            <Textarea
              rows={6}
              value={settings.robots_txt_content ?? "User-agent: *\nAllow: /\nSitemap: /sitemap.xml"}
              onChange={(e) => update("robots_txt_content", e.target.value)}
            />
            <div className="rounded-lg bg-surface p-3 font-mono text-xs">
              <p className="mb-1 font-sans font-medium text-navy">Live preview:</p>
              <pre>{settings.robots_txt_content ?? ""}</pre>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Google Search Console Verification</Label>
            <Input
              value={settings.google_search_console ?? ""}
              onChange={(e) => update("google_search_console", e.target.value)}
              placeholder="google-site-verification=..."
            />
          </div>

          <div className="space-y-2">
            <Label>Bing Webmaster Verification</Label>
            <Input
              value={settings.bing_webmaster ?? ""}
              onChange={(e) => update("bing_webmaster", e.target.value)}
              placeholder="msvalidate.01=..."
            />
          </div>
        </div>
      )}
    </SettingsForm>
  );
}
