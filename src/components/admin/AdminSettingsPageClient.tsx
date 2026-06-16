"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { Button } from "@/components/ui/button";
import { ExternalLink, Download } from "lucide-react";

export function AdminSettingsPageClient({
  initialSettings,
}: {
  initialSettings: Record<string, string>;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://texasattorneyfinder.com";

  function openVercel() {
    window.open(
      `https://vercel.com/new/clone?repository-url=${encodeURIComponent("https://github.com/your-repo/texas-attorney-finder")}&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,NEXT_PUBLIC_SITE_URL&envDescription=${encodeURIComponent("Texas Attorney Finder env vars")}`,
      "_blank",
    );
  }

  function openNetlify() {
    window.open("https://app.netlify.com/start", "_blank");
  }

  return (
    <SettingsForm initialSettings={initialSettings}>
      {({ settings, update }) => (
        <div className="max-w-2xl space-y-8">
          {/* General */}
          <section className="rounded-xl border bg-white p-6 space-y-4">
            <h2 className="font-heading font-semibold text-navy">General</h2>
            <div className="space-y-2">
              <Label>Site Name</Label>
              <Input
                value={settings.site_name ?? ""}
                onChange={(e) => update("site_name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Tagline / Description</Label>
              <Input
                value={settings.site_description ?? ""}
                onChange={(e) => update("site_description", e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Contact Email</Label>
                <Input
                  type="email"
                  value={settings.contact_email ?? ""}
                  onChange={(e) => update("contact_email", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Contact Phone</Label>
                <Input
                  value={settings.contact_phone ?? ""}
                  onChange={(e) => update("contact_phone", e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Appearance */}
          <section className="rounded-xl border bg-white p-6 space-y-4">
            <h2 className="font-heading font-semibold text-navy">Appearance</h2>
            <div className="space-y-2">
              <Label>Logo URL</Label>
              <Input
                value={settings.site_logo ?? ""}
                onChange={(e) => update("site_logo", e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>Favicon URL</Label>
              <Input
                value={settings.site_favicon ?? ""}
                onChange={(e) => update("site_favicon", e.target.value)}
                placeholder="https://..."
              />
            </div>
          </section>

          {/* Domain */}
          <section className="rounded-xl border bg-white p-6 space-y-4">
            <h2 className="font-heading font-semibold text-navy">Custom Domain</h2>
            <div className="space-y-2">
              <Label>Domain</Label>
              <Input
                value={settings.custom_domain ?? siteUrl}
                onChange={(e) => update("custom_domain", e.target.value)}
                placeholder="https://texasattorneyfinder.com"
              />
            </div>
          </section>

          {/* Scripts */}
          <section className="rounded-xl border bg-white p-6 space-y-4">
            <h2 className="font-heading font-semibold text-navy">Custom Scripts</h2>
            <div className="space-y-2">
              <Label>Header Scripts (&lt;head&gt;)</Label>
              <Textarea
                rows={4}
                value={settings.header_scripts ?? ""}
                onChange={(e) => update("header_scripts", e.target.value)}
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-2">
              <Label>Footer Scripts (before &lt;/body&gt;)</Label>
              <Textarea
                rows={4}
                value={settings.footer_scripts ?? ""}
                onChange={(e) => update("footer_scripts", e.target.value)}
                className="font-mono text-xs"
              />
            </div>
          </section>

          {/* Social */}
          <section className="rounded-xl border bg-white p-6 space-y-4">
            <h2 className="font-heading font-semibold text-navy">Social Links</h2>
            {(["social_facebook", "social_twitter", "social_linkedin"] as const).map(
              (key) => (
                <div key={key} className="space-y-2">
                  <Label>{key.replace("social_", "").charAt(0).toUpperCase() + key.replace("social_", "").slice(1)}</Label>
                  <Input
                    value={settings[key] ?? ""}
                    onChange={(e) => update(key, e.target.value)}
                    placeholder="https://"
                  />
                </div>
              ),
            )}
          </section>

          {/* Deploy */}
          <section className="rounded-xl border bg-white p-6 space-y-4">
            <h2 className="font-heading font-semibold text-navy">Deploy</h2>
            <p className="text-sm text-muted-foreground">
              Deploy your site to a hosting platform. Make sure all environment
              variables from <code>.env.local</code> are configured.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={openVercel}>
                <ExternalLink className="size-4" />
                Deploy to Vercel
              </Button>
              <Button variant="outline" onClick={openNetlify}>
                <ExternalLink className="size-4" />
                Deploy to Netlify
              </Button>
              <Button variant="outline" disabled title="Use git clone or GitHub download">
                <Download className="size-4" />
                Download as ZIP
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              ZIP export requires cloning the repository from GitHub. Connect your
              repo to Vercel or Netlify for automatic deployments.
            </p>
          </section>
        </div>
      )}
    </SettingsForm>
  );
}
