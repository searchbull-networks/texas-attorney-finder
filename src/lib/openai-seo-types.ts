/** Shared types for OpenAI SEO generation (safe for client + server) */
export interface GeneratedSeoContent {
  description: string;
  meta_title: string;
  meta_description: string;
}

export interface GeneratedCategoryContent extends GeneratedSeoContent {
  offering_description: string;
  offering_services: string[];
}

export interface OpenAiConfig {
  apiKey: string;
  model: string;
}
