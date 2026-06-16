import Link from "next/link";
import type { IntroductionPart } from "@/lib/attorney-helpers";
import { getAttorneyIntroductionParagraphs } from "@/lib/attorney-helpers";
import type { Attorney } from "@/types";

interface ListingIntroductionProps {
  attorney: Attorney;
  reviewTotal: number;
}

const linkClassName =
  "font-medium text-navy underline decoration-gold/50 underline-offset-2 transition-colors hover:text-gold";

function renderIntroductionPart(part: IntroductionPart, index: number) {
  if (part.type === "text") {
    return <span key={index}>{part.value}</span>;
  }

  if (part.type === "category") {
    return (
      <Link
        key={index}
        href={`/category/${part.slug}`}
        className={linkClassName}
      >
        {part.name}
      </Link>
    );
  }

  if (part.type === "city") {
    return (
      <Link
        key={index}
        href={`/city/${part.slug}`}
        className={linkClassName}
      >
        {part.name}
      </Link>
    );
  }

  return (
    <a
      key={index}
      href={part.url}
      target="_blank"
      rel="noopener noreferrer"
      className={linkClassName}
    >
      {part.label}
    </a>
  );
}

/** Listing introduction with internal category links and external website links */
export function ListingIntroduction({
  attorney,
  reviewTotal,
}: ListingIntroductionProps) {
  const paragraphs = getAttorneyIntroductionParagraphs(attorney, reviewTotal);

  return (
    <section className="space-y-4">
      {paragraphs.map((parts, paragraphIndex) => (
        <p
          key={paragraphIndex}
          className="leading-relaxed text-muted-foreground"
        >
          {parts.map((part, index) =>
            renderIntroductionPart(part, paragraphIndex * 100 + index),
          )}
        </p>
      ))}
    </section>
  );
}
