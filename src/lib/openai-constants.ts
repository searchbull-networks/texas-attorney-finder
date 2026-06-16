/** Default cheap model — good quality, low cost */
export const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

/** Budget-friendly OpenAI models for SEO generation */
export const OPENAI_MODEL_OPTIONS = [
  {
    id: "gpt-4o-mini",
    label: "GPT-4o Mini (recommended — best value)",
  },
  {
    id: "gpt-4.1-nano",
    label: "GPT-4.1 Nano (lowest cost)",
  },
  {
    id: "gpt-3.5-turbo",
    label: "GPT-3.5 Turbo (legacy budget)",
  },
] as const;
