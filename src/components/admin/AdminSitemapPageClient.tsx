"use client";

import { useEffect, useState } from "react";
import { Loader2, Map, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { SettingsForm } from "@/components/admin/SettingsForm";

export function AdminSitemapPageClient({
  initialSettings,
}: {
  initialSettings: Record<string, string>;
}) {
  const [urls, setUrls] = useState<{ loc: string; lastmod?: string }[]>([]);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pingMsg, setPingMsg] = useState<string | null>(null);

  const sitemapUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/sitemap.xml`
      : "/sitemap.xml";

  function loadSitemap() {
    void fetch("/api/admin/sitemap")
      .then((r) => r.json())
      .then((data) => {
        setUrls(data.urls ?? []);
        setGeneratedAt(data.generatedAt);
        setCount(data.count ?? 0);
      });
  }

  useEffect(() => {
    loadSitemap();
  }, []);

  async function generate() {
    setLoading(true);
    const res = await fetch("/api/admin/sitemap", { method: "POST" });
    const data = await res.json();
    setUrls(data.urls?.slice(0, 20) ?? []);
    setGeneratedAt(data.generatedAt);
    setCount(data.count ?? 0);
    setLoading(false);
  }

  async function ping(engine: "google" | "bing") {
    const url = encodeURIComponent(sitemapUrl);
    const pingUrl =
      engine === "google"
        ? `https://www.google.com/ping?sitemap=${url}`
        : `https://www.bing.com/ping?sitemap=${url}`;

    setPingMsg(`Pinging ${engine}…`);
    window.open(pingUrl, "_blank");
    setPingMsg(`Opened ${engine} ping URL in new tab.`);
  }

  function downloadXml() {
    window.open(sitemapUrl, "_blank");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => void generate()}
            disabled={loading}
            className="bg-navy text-white hover:bg-navy-light"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            Generate Sitemap Now
          </Button>
          <Button variant="outline" onClick={downloadXml}>
            <Download className="size-4" />
            Download sitemap.xml
          </Button>
          <Button variant="outline" onClick={() => ping("google")}>
            Ping Google
          </Button>
          <Button variant="outline" onClick={() => ping("bing")}>
            Ping Bing
          </Button>
        </div>

        {pingMsg && <p className="text-sm text-muted-foreground">{pingMsg}</p>}

        <div className="flex items-center gap-4 text-sm">
          <Map className="size-5 text-gold" />
          <div>
            <p className="font-medium text-navy">
              {count.toLocaleString()} URLs in sitemap
            </p>
            <p className="text-muted-foreground">
              Last generated:{" "}
              {generatedAt
                ? new Date(generatedAt).toLocaleString()
                : "Never"}
            </p>
          </div>
        </div>
      </div>

      <SettingsForm initialSettings={initialSettings}>
        {({ settings, update }) => (
          <div className="flex items-center gap-3 rounded-xl border bg-white p-4">
            <Switch
              checked={settings.sitemap_auto_generate === "true"}
              onCheckedChange={(c) =>
                update("sitemap_auto_generate", c ? "true" : "false")
              }
            />
            <Label>Auto-generate sitemap on every new publish</Label>
          </div>
        )}
      </SettingsForm>

      {urls.length > 0 && (
        <div className="rounded-xl border bg-white p-6">
          <h3 className="font-heading font-semibold text-navy mb-3">
            Preview (first 20 URLs)
          </h3>
          <ul className="space-y-1 font-mono text-xs text-muted-foreground">
            {urls.slice(0, 20).map((u) => (
              <li key={u.loc} className="truncate">{u.loc}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
