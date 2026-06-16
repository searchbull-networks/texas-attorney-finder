"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

const MASKED_API_KEY = /^[•*.\u2022]{4,}$/;

function sanitizeSettingsPayload(
  settings: Record<string, string>,
): Record<string, string> {
  const payload = { ...settings };
  const apiKey = payload.openai_api_key?.trim();

  if (!apiKey || MASKED_API_KEY.test(apiKey)) {
    delete payload.openai_api_key;
  }

  return payload;
}

interface SettingsFormProps {
  initialSettings: Record<string, string>;
  children: (props: {
    settings: Record<string, string>;
    update: (key: string, value: string) => void;
  }) => React.ReactNode;
  /** Merge extra fields (e.g. API key from separate input) before save */
  preparePayload?: (settings: Record<string, string>) => Record<string, string>;
  onSave?: (result: { includedApiKey: boolean }) => void;
}

/** Reusable form wrapper that saves key/value pairs to site_settings */
export function SettingsForm({
  initialSettings,
  children,
  preparePayload,
  onSave,
}: SettingsFormProps) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function update(key: string, value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setLoading(true);
    setMessage(null);

    try {
      const merged = preparePayload ? preparePayload(settings) : settings;
      const payload = sanitizeSettingsPayload(merged);
      const includedApiKey = Boolean(payload.openai_api_key?.trim());

      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: payload }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Save failed");

      setMessage({ type: "success", text: "Settings saved successfully." });
      onSave?.({ includedApiKey });
      router.refresh();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Save failed",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {message && (
        <Alert variant={message.type === "error" ? "destructive" : "default"}>
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      {children({ settings, update })}

      <Button
        onClick={() => void handleSave()}
        disabled={loading}
        className="bg-navy text-white hover:bg-navy-light"
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Save className="size-4" />
        )}
        Save Settings
      </Button>
    </div>
  );
}
