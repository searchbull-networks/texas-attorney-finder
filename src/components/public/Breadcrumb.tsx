import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { breadcrumbSchema } from "@/lib/schema";
import { getSiteUrl } from "@/lib/seo";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

/** Accessible breadcrumb nav with BreadcrumbList JSON-LD */
export function Breadcrumb({ items }: BreadcrumbProps) {
  const schemaItems = [
    { name: "Home", url: getSiteUrl() },
    ...items.map((item) => ({
      name: item.label,
      url: item.href ? `${getSiteUrl()}${item.href}` : getSiteUrl(),
    })),
  ];

  const schema = breadcrumbSchema(schemaItems);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          <li>
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-navy"
            >
              <Home className="size-3.5" />
              Home
            </Link>
          </li>
          {items.map((item, index) => (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1">
              <ChevronRight className="size-3.5 text-muted-foreground/60" />
              {item.href && index < items.length - 1 ? (
                <Link href={item.href} className="hover:text-navy">
                  {item.label}
                </Link>
              ) : (
                <span className="font-medium text-navy">{item.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
