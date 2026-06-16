import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { createAdminClient } from "@/lib/supabase/server";
import { buildCategoryOfferingServicesPayload } from "@/lib/category-offering";
import {
  generateCategorySeoContent,
  generateCitySeoContent,
  getOpenAiConfig,
} from "@/lib/openai-seo";

interface GenerateBody {
  type: "city" | "category";
  id: string;
}

/** POST /api/admin/openai/generate — AI SEO for one city or category */
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const config = await getOpenAiConfig();
  if (!config) {
    return NextResponse.json(
      { error: "OpenAI API key not configured." },
      { status: 400 },
    );
  }

  let body: GenerateBody;
  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.id || (body.type !== "city" && body.type !== "category")) {
    return NextResponse.json(
      { error: "Body must include type (city|category) and id" },
      { status: 400 },
    );
  }

  const supabase = await createAdminClient();

  try {
    if (body.type === "city") {
      const { data: city, error } = await supabase
        .from("cities")
        .select("id, name, state, attorney_count")
        .eq("id", body.id)
        .maybeSingle();

      if (error || !city) {
        return NextResponse.json({ error: "City not found" }, { status: 404 });
      }

      const content = await generateCitySeoContent(config, city);

      const { error: updateError } = await supabase
        .from("cities")
        .update({
          description: content.description,
          meta_title: content.meta_title,
          meta_description: content.meta_description,
        })
        .eq("id", body.id);

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        type: "city",
        name: city.name,
        content,
      });
    }

    const { data: category, error } = await supabase
      .from("categories")
      .select("id, name, attorney_count")
      .eq("id", body.id)
      .maybeSingle();

    if (error || !category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const content = await generateCategorySeoContent(config, category);
    const offeringPayload = buildCategoryOfferingServicesPayload(
      content.offering_description,
      content.offering_services,
    );

    const { error: updateError } = await supabase
      .from("categories")
      .update({
        description: content.description,
        meta_title: content.meta_title,
        meta_description: content.meta_description,
        offering_services: offeringPayload,
      })
      .eq("id", body.id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

      return NextResponse.json({
        success: true,
        type: "category",
        name: category.name,
        content,
        offering_services: offeringPayload,
      });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Generation failed",
      },
      { status: 502 },
    );
  }
}
