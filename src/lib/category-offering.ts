import type { CategoryOfferingServices, JsonValue } from "@/types";

/** Parse categories.offering_services JSONB into description + bullet list */
export function parseCategoryOfferingServices(
  value: JsonValue | null | undefined,
): CategoryOfferingServices | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const record = value as Record<string, unknown>;
  const description = String(record.description ?? "").trim();
  const services = Array.isArray(record.services)
    ? record.services.map((item) => String(item).trim()).filter(Boolean)
    : [];

  if (!description && services.length === 0) {
    return null;
  }

  return { description, services };
}

/** Resolve offering services from category DB row, with listing-level fallback */
export function getListingOfferingServices(
  mainCategory: string | null | undefined,
  categories: string[] | null | undefined,
  categoryRecord: {
    offering_services?: JsonValue | null;
    description?: string | null;
    name?: string;
  } | null,
): CategoryOfferingServices | null {
  const fromDb = parseCategoryOfferingServices(
    categoryRecord?.offering_services ?? null,
  );
  if (fromDb) return fromDb;

  const label = mainCategory?.trim() || categoryRecord?.name?.trim();
  if (!label) return null;

  const extraCategories = (categories ?? [])
    .map((item) => item?.trim())
    .filter((item): item is string => Boolean(item && item !== label))
    .slice(0, 6);

  const defaultServices = [
    `${label} consultations`,
    "Legal case evaluation",
    "Document preparation and review",
    "Client representation",
    "Court and hearing support",
    "Legal advice and guidance",
  ];

  const categoryDescription = categoryRecord?.description
    ?.split("\n")
    .map((line) => line.trim())
    .find(Boolean);

  return {
    description:
      categoryDescription ??
      `${label} services for Texas clients, including consultations, representation, and practical legal guidance tailored to your situation.`,
    services: extraCategories.length >= 3 ? extraCategories : defaultServices,
  };
}

/** Build JSONB payload for categories.offering_services */
export function buildCategoryOfferingServicesPayload(
  description: string,
  services: string[],
): CategoryOfferingServices {
  return {
    description: description.trim(),
    services: services.map((item) => item.trim()).filter(Boolean),
  };
}
