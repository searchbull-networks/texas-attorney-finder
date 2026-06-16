import { resolveSchemas, type SchemaMarkupProps } from "@/lib/schema";

/** Renders JSON-LD structured data for SEO (LegalService, FAQPage, etc.) */
export function SchemaMarkup(props: SchemaMarkupProps) {
  const schemas = resolveSchemas(props);

  if (schemas.length === 0) {
    return null;
  }

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}
