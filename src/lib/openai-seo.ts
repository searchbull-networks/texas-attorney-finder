import "server-only";

import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { DEFAULT_OPENAI_MODEL } from "@/lib/openai-constants";
import type { GeneratedCategoryContent, GeneratedSeoContent, OpenAiConfig } from "@/lib/openai-seo-types";

export type { GeneratedCategoryContent, GeneratedSeoContent, OpenAiConfig } from "@/lib/openai-seo-types";

export async function getOpenAiConfig(): Promise<OpenAiConfig | null> {
  const settings = await getSiteSettingsMap();
  const apiKey = settings.openai_api_key?.trim();
  if (!apiKey) return null;

  return {
    apiKey,
    model: settings.openai_model?.trim() || DEFAULT_OPENAI_MODEL,
  };
}

function trimMeta(text: string, max: number): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return cleaned.slice(0, max - 1).replace(/[,;:\s]+$/, "") + "…";
}

export async function callOpenAiJson<T>(
  config: OpenAiConfig,
  systemPrompt: string,
  userPrompt: string,
): Promise<T> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  const data = (await response.json()) as {
    error?: { message?: string };
    choices?: { message?: { content?: string } }[];
  };

  if (!response.ok) {
    throw new Error(data.error?.message ?? `OpenAI request failed (${response.status})`);
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned an empty response");
  }

  return JSON.parse(content) as T;
}

export async function testOpenAiConnection(config: OpenAiConfig): Promise<string> {
  const result = await callOpenAiJson<{ ok: boolean; message: string }>(
    config,
    "Reply with JSON only: { \"ok\": true, \"message\": \"short confirmation\" }",
    "Say hello — connection test for Texas Attorney Finder admin.",
  );
  return result.message || "Connection successful";
}

export async function generateCitySeoContent(
  config: OpenAiConfig,
  city: { name: string; state?: string | null; attorney_count?: number },
): Promise<GeneratedSeoContent> {
  const state = city.state ?? "Texas";
  const count = city.attorney_count ?? 0;

  const raw = await callOpenAiJson<GeneratedSeoContent>(
    config,
    `You write SEO copy for texasattorneyfinder.com, a Texas attorney directory.
Return valid JSON only with keys: description, meta_title, meta_description.
description: 2 short paragraphs, 90-130 words total, unique and helpful for people finding lawyers.
meta_title: max 60 characters, include city name and Texas.
meta_description: max 155 characters, compelling summary with city name.`,
    `City: ${city.name}, ${state}
Listed attorneys on site: ${count}
Write SEO content for the city landing page /city/${city.name.toLowerCase().replace(/\s+/g, "-")}.`,
  );

  return {
    description: raw.description?.trim() ?? "",
    meta_title: trimMeta(raw.meta_title ?? "", 60),
    meta_description: trimMeta(raw.meta_description ?? "", 155),
  };
}

export async function generateCategorySeoContent(
  config: OpenAiConfig,
  category: { name: string; attorney_count?: number },
): Promise<GeneratedCategoryContent> {
  const count = category.attorney_count ?? 0;

  const raw = await callOpenAiJson<GeneratedCategoryContent>(
    config,
    `You write SEO and service copy for texasattorneyfinder.com, a Texas attorney directory.
Return valid JSON only with keys: description, meta_title, meta_description, offering_description, offering_services.
description: 2 short paragraphs, 90-130 words, explain the practice area and why users should browse Texas attorneys in this category.
meta_title: max 60 characters, include category and Texas attorneys.
meta_description: max 155 characters, include category name and Texas.
offering_description: 1-2 sentences (35-55 words) describing legal services attorneys in this practice area typically offer Texas clients.
offering_services: JSON array of 5-8 concise service bullet strings (3-8 words each), specific to the practice area.`,
    `Practice area / category: ${category.name}
Listed attorneys on site: ${count}
Write SEO content and offering services for ${category.name} attorneys in Texas.`,
  );

  const offeringServices = Array.isArray(raw.offering_services)
    ? raw.offering_services.map((item) => String(item).trim()).filter(Boolean).slice(0, 8)
    : [];

  return {
    description: raw.description?.trim() ?? "",
    meta_title: trimMeta(raw.meta_title ?? "", 60),
    meta_description: trimMeta(raw.meta_description ?? "", 155),
    offering_description: raw.offering_description?.trim() ?? "",
    offering_services: offeringServices,
  };
}
