"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  Save,
  Sparkles,
  KeyRound,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  DEFAULT_OPENAI_MODEL,
  OPENAI_MODEL_OPTIONS,
} from "@/lib/openai-constants";
import { parseCategoryOfferingServices } from "@/lib/category-offering";
import type { Category, City } from "@/types";

interface AdminApiSettingsPageClientProps {
  initialSettings: Record<string, string>;
  hasStoredApiKey: boolean;
  cities: City[];
  categories: Category[];
}

type RowStatus = "idle" | "loading" | "done" | "error";

export function AdminApiSettingsPageClient({
  initialSettings,
  hasStoredApiKey: initialHasStoredKey,
  cities,
  categories,
}: AdminApiSettingsPageClientProps) {
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [hasStoredKey, setHasStoredKey] = useState(initialHasStoredKey);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [cityStatus, setCityStatus] = useState<Record<string, RowStatus>>({});
  const [categoryStatus, setCategoryStatus] = useState<Record<string, RowStatus>>({});
  const [bulkRunning, setBulkRunning] = useState<"city" | "category" | null>(null);
  const [bulkProgress, setBulkProgress] = useState({ done: 0, total: 0 });

  useEffect(() => {
    let cancelled = false;

    async function loadKeyStatus() {
      try {
        const res = await fetch("/api/admin/settings");
        const data = (await res.json()) as { hasOpenAiKey?: boolean; error?: string };
        if (!cancelled && res.ok && data.hasOpenAiKey) {
          setHasStoredKey(true);
        }
      } catch {
        // Ignore — server-rendered initialHasStoredKey is the fallback
      }
    }

    void loadKeyStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleTestConnection(model: string) {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/openai/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: apiKeyInput.trim() || undefined,
          model: model.trim() || DEFAULT_OPENAI_MODEL,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Test failed");
      setTestResult({
        type: "success",
        text: `${data.message} (model: ${data.model})`,
      });
    } catch (error) {
      setTestResult({
        type: "error",
        text: error instanceof Error ? error.message : "Test failed",
      });
    } finally {
      setTesting(false);
    }
  }

  async function generateOne(type: "city" | "category", id: string) {
    const setStatus = type === "city" ? setCityStatus : setCategoryStatus;
    setStatus((prev) => ({ ...prev, [id]: "loading" }));

    try {
      const res = await fetch("/api/admin/openai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");
      setStatus((prev) => ({ ...prev, [id]: "done" }));
    } catch {
      setStatus((prev) => ({ ...prev, [id]: "error" }));
    }
  }

  async function generateAll(type: "city" | "category") {
    const items = type === "city" ? cities : categories;
    setBulkRunning(type);
    setBulkProgress({ done: 0, total: items.length });

    for (let i = 0; i < items.length; i++) {
      await generateOne(type, items[i].id);
      setBulkProgress({ done: i + 1, total: items.length });
      if (i < items.length - 1) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }

    setBulkRunning(null);
  }

  function statusBadge(status: RowStatus | undefined) {
    if (status === "loading") {
      return (
        <Badge variant="secondary">
          <Loader2 className="mr-1 size-3 animate-spin" />
          Generating
        </Badge>
      );
    }
    if (status === "done") {
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          <CheckCircle2 className="mr-1 size-3" />
          Done
        </Badge>
      );
    }
    if (status === "error") {
      return (
        <Badge variant="destructive">
          <AlertCircle className="mr-1 size-3" />
          Failed
        </Badge>
      );
    }
    return null;
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-muted-foreground">
          Connect OpenAI to auto-generate SEO descriptions, meta titles, and meta
          descriptions for city and category pages. Uses a low-cost model by default.
        </p>
      </div>

      <SettingsForm
        initialSettings={{
          ...initialSettings,
          openai_api_key: "",
          openai_model:
            initialSettings.openai_model?.trim() || DEFAULT_OPENAI_MODEL,
        }}
        preparePayload={(settings) => {
          const payload = { ...settings };
          if (apiKeyInput.trim()) {
            payload.openai_api_key = apiKeyInput.trim();
          } else {
            delete payload.openai_api_key;
          }
          return payload;
        }}
        onSave={({ includedApiKey }) => {
          if (includedApiKey || initialHasStoredKey) {
            setHasStoredKey(true);
          }
          setApiKeyInput("");
        }}
      >
        {({ settings, update }) => (
          <>
            <div className="rounded-xl border bg-white p-6 space-y-5">
              <h2 className="font-heading text-lg font-semibold text-navy flex items-center gap-2">
                <KeyRound className="size-5 text-gold" />
                OpenAI API Settings
              </h2>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Label htmlFor="openai_api_key">
                    {hasStoredKey ? "Replace API Key (optional)" : "API Key"}
                  </Label>
                  {hasStoredKey && (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                      <CheckCircle2 className="mr-1 size-3" />
                      API key saved
                    </Badge>
                  )}
                </div>
                <Input
                  id="openai_api_key"
                  type="password"
                  placeholder={
                    hasStoredKey
                      ? "Leave blank to keep current key"
                      : "sk-..."
                  }
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  autoComplete="off"
                />
                <p className="text-xs text-muted-foreground">
                  Get your key from{" "}
                  <a
                    href="https://platform.openai.com/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-navy underline"
                  >
                    platform.openai.com/api-keys
                  </a>
                  . Stored securely in site settings (server-side only).
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="openai_model">Model (budget-friendly)</Label>
                <select
                  id="openai_model"
                  value={settings.openai_model || DEFAULT_OPENAI_MODEL}
                  onChange={(e) => update("openai_model", e.target.value)}
                  className="h-10 w-full rounded-lg border px-3 text-sm"
                >
                  {OPENAI_MODEL_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  GPT-4o Mini is recommended — strong quality at the lowest practical
                  cost for bulk SEO generation.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={testing || (!hasStoredKey && !apiKeyInput.trim())}
                  onClick={() => void handleTestConnection(settings.openai_model)}
                >
                  {testing ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="size-4" />
                  )}
                  Test Connection
                </Button>
              </div>

              {testResult && (
                <Alert variant={testResult.type === "error" ? "destructive" : "default"}>
                  <AlertDescription>{testResult.text}</AlertDescription>
                </Alert>
              )}

              <p className="text-xs text-muted-foreground">
                {hasStoredKey
                  ? "Your API key is stored securely. Test connection uses the saved key, or a new key you paste above before saving."
                  : "Save your key first, or paste it above and click Test Connection to try it before saving."}
              </p>
            </div>
          </>
        )}
      </SettingsForm>

      {/* Cities */}
      <div className="rounded-xl border bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold text-navy">
              City SEO Content
            </h2>
            <p className="text-sm text-muted-foreground">
              Generate description, meta title & meta description for {cities.length}{" "}
              cities
            </p>
          </div>
          <Button
            disabled={bulkRunning !== null}
            onClick={() => void generateAll("city")}
            className="bg-navy text-white hover:bg-navy-light"
          >
            {bulkRunning === "city" ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {bulkProgress.done}/{bulkProgress.total}
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Generate All Cities
              </>
            )}
          </Button>
        </div>

        <div className="max-h-96 overflow-y-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b text-left">
                <th className="px-4 py-2 font-medium">City</th>
                <th className="px-4 py-2 font-medium">Attorneys</th>
                <th className="px-4 py-2 font-medium">SEO</th>
                <th className="px-4 py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {cities.map((city) => (
                <tr key={city.id} className="border-b last:border-0">
                  <td className="px-4 py-2 font-medium">{city.name}</td>
                  <td className="px-4 py-2 text-muted-foreground">
                    {city.attorney_count}
                  </td>
                  <td className="px-4 py-2">
                    {city.description ? (
                      <Badge variant="secondary">Has content</Badge>
                    ) : (
                      <Badge variant="outline">Empty</Badge>
                    )}
                    {statusBadge(cityStatus[city.id])}
                  </td>
                  <td className="px-4 py-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={bulkRunning !== null || cityStatus[city.id] === "loading"}
                      onClick={() => void generateOne("city", city.id)}
                    >
                      <Sparkles className="size-3.5" />
                      Generate
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Categories */}
      <div className="rounded-xl border bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold text-navy">
              Category SEO Content
            </h2>
            <p className="text-sm text-muted-foreground">
              Generate description, meta tags, and offering services for{" "}
              {categories.length} practice areas
            </p>
          </div>
          <Button
            disabled={bulkRunning !== null}
            onClick={() => void generateAll("category")}
            className="bg-navy text-white hover:bg-navy-light"
          >
            {bulkRunning === "category" ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {bulkProgress.done}/{bulkProgress.total}
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Generate All Categories
              </>
            )}
          </Button>
        </div>

        <div className="max-h-96 overflow-y-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b text-left">
                <th className="px-4 py-2 font-medium">Category</th>
                <th className="px-4 py-2 font-medium">Attorneys</th>
                <th className="px-4 py-2 font-medium">Content</th>
                <th className="px-4 py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id} className="border-b last:border-0">
                  <td className="px-4 py-2 font-medium">{category.name}</td>
                  <td className="px-4 py-2 text-muted-foreground">
                    {category.attorney_count}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex flex-wrap gap-1">
                      {category.description ? (
                        <Badge variant="secondary">SEO</Badge>
                      ) : (
                        <Badge variant="outline">No SEO</Badge>
                      )}
                      {parseCategoryOfferingServices(category.offering_services) ? (
                        <Badge variant="secondary">Offering</Badge>
                      ) : (
                        <Badge variant="outline">No offering</Badge>
                      )}
                    </div>
                    {statusBadge(categoryStatus[category.id])}
                  </td>
                  <td className="px-4 py-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={
                        bulkRunning !== null ||
                        categoryStatus[category.id] === "loading"
                      }
                      onClick={() => void generateOne("category", category.id)}
                    >
                      <Sparkles className="size-3.5" />
                      Generate
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
