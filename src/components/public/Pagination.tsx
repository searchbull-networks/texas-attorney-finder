import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}

/** Simple page-number pagination preserving URL search params */
export function Pagination({
  currentPage,
  totalPages,
  basePath,
  searchParams = {},
}: PaginationProps) {
  if (totalPages <= 1) return null;

  function buildHref(page: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value) params.set(key, value);
    }
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (page) =>
      page === 1 ||
      page === totalPages ||
      Math.abs(page - currentPage) <= 2,
  );

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
      {currentPage > 1 && (
        <Button
          variant="outline"
          size="sm"
          render={<Link href={buildHref(currentPage - 1)} />}
        >
          <ChevronLeft className="size-4" />
          Prev
        </Button>
      )}

      {pages.map((page, index) => {
        const prev = pages[index - 1];
        const showEllipsis = prev && page - prev > 1;

        return (
          <span key={page} className="flex items-center gap-1">
            {showEllipsis && <span className="px-2 text-muted-foreground">…</span>}
            <Button
              variant={page === currentPage ? "default" : "outline"}
              size="sm"
              className={page === currentPage ? "bg-navy text-white" : ""}
              render={<Link href={buildHref(page)} />}
            >
              {page}
            </Button>
          </span>
        );
      })}

      {currentPage < totalPages && (
        <Button
          variant="outline"
          size="sm"
          render={<Link href={buildHref(currentPage + 1)} />}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      )}
    </nav>
  );
}
