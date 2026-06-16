import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { DEFAULT_OPENAI_MODEL } from "@/lib/openai-constants";
import { getOpenAiConfig, testOpenAiConnection } from "@/lib/openai-seo";
import type { OpenAiConfig } from "@/lib/openai-seo-types";

interface TestBody {
  apiKey?: string;
  model?: string;
}

/** POST /api/admin/openai/test — verify API key and model */
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  let body: TestBody = {};
  try {
    body = (await request.json()) as TestBody;
  } catch {
    // Empty body is fine — use stored key
  }

  let config: OpenAiConfig | null = null;
  const inlineKey = body.apiKey?.trim();

  if (inlineKey) {
    config = {
      apiKey: inlineKey,
      model: body.model?.trim() || DEFAULT_OPENAI_MODEL,
    };
  } else {
    config = await getOpenAiConfig();
  }

  if (!config) {
    return NextResponse.json(
      { error: "OpenAI API key not configured. Enter your key and save, or paste it to test first." },
      { status: 400 },
    );
  }

  try {
    const message = await testOpenAiConnection(config);
    return NextResponse.json({ success: true, message, model: config.model });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "OpenAI connection failed",
      },
      { status: 502 },
    );
  }
}
