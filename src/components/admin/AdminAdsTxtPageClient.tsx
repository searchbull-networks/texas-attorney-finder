"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { ExternalLink } from "lucide-react";

const DEFAULT_ADS_TXT = `# ads.txt for Texas Attorney Finder
# Replace pub-XXXXXXXXXX with your AdSense publisher ID
google.com, pub-XXXXXXXXXX, DIRECT, f08c47fec0942fa0`;

export function AdminAdsTxtPageClient({
  initialSettings,
}: {
  initialSettings: Record<string, string>;
}) {
  return (
    <SettingsForm initialSettings={initialSettings}>
      {({ settings, update }) => (
        <div className="max-w-2xl space-y-4">
          <div className="rounded-xl border bg-white p-6 space-y-2">
            <Label>ads.txt Content</Label>
            <Textarea
              rows={10}
              value={settings.ads_txt_content || DEFAULT_ADS_TXT}
              onChange={(e) => update("ads_txt_content", e.target.value)}
              className="font-mono text-sm"
            />
            <a
              href="/ads.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-navy underline hover:text-gold"
            >
              Preview live /ads.txt
              <ExternalLink className="size-3" />
            </a>
          </div>
        </div>
      )}
    </SettingsForm>
  );
}
