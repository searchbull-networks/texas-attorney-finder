"use client";

import { useEffect, useState } from "react";
import { Loader2, Zap, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SettingsForm } from "@/components/admin/SettingsForm";

function generateKey() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 32 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length)),
  ).join("");
}

export function AdminIndexNowPageClient({
  initialSettings,
}: {
  initialSettings: Record<string, string>;
}) {
  const [log, setLog] = useState<{
    date: string;
    urlsSubmitted: number;
    status: number;
    ok: boolean;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void fetch("/api/admin/indexnow")
      .then((r) => r.json())
      .then((data) => setLog(data.lastLog));
  }, []);

  async function submitAll() {
    setSubmitting(true);
    const res = await fetch("/api/admin/indexnow", { method: "POST" });
    const data = await res.json();
    setLog(data);
    setSubmitting(false);
  }

  return (
    <div className="space-y-6">
      <SettingsForm initialSettings={initialSettings}>
        {({ settings, update }) => (
          <div className="max-w-2xl space-y-6 rounded-xl border bg-white p-6">
            <div className="space-y-2">
              <Label>IndexNow API Key</Label>
              <div className="flex gap-2">
                <Input
                  value={settings.indexnow_key ?? ""}
                  onChange={(e) => update("indexnow_key", e.target.value)}
                  placeholder="32-character key"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => update("indexnow_key", generateKey())}
                >
                  <KeyRound className="size-4" />
                  Generate
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Upload a file named <code>{settings.indexnow_key || "YOUR_KEY"}.txt</code> containing
                the key to your site root so IndexNow can verify ownership.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Switch
                checked={settings.indexnow_auto_submit === "true"}
                onCheckedChange={(c) =>
                  update("indexnow_auto_submit", c ? "true" : "false")
                }
              />
              <Label>Auto-submit to IndexNow on publish</Label>
            </div>
          </div>
        )}
      </SettingsForm>

      <div className="rounded-xl border bg-white p-6 space-y-4">
        <Button
          onClick={() => void submitAll()}
          disabled={submitting}
          className="bg-navy text-white hover:bg-navy-light"
        >
          {submitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Zap className="size-4" />
          )}
          Submit All Published URLs
        </Button>

        {log && (
          <div className="rounded-lg bg-surface p-4 text-sm">
            <p className="font-medium text-navy">Last submission</p>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              <li>Date: {new Date(log.date).toLocaleString()}</li>
              <li>URLs submitted: {log.urlsSubmitted}</li>
              <li>Response: HTTP {log.status} ({log.ok ? "OK" : "Failed"})</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
