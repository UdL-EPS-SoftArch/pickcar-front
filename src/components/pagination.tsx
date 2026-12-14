import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PageInfo } from "@/api/pagination";

type SearchParams = Record<string, string | string[] | undefined>;

type Props = {
    page: PageInfo;
    /** Path of the list, e.g. "/users" */
    pathname: string;
    /** The page's current search params: filters and size are kept in the links */
    searchParams?: SearchParams;
};

/** Link to page `index` (zero-based) keeping the other params. `?page=` is one-based for people */
function pageHref(pathname: string, searchParams: SearchParams, index: number): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
        if (key === "page" || value === undefined) continue;
        for (const v of [value].flat()) params.append(key, v);
    }
    if (index > 0) params.set("page", String(index + 1));
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
}

/**
 * Previous / next links for a Spring Data REST page. The page lives in the URL,
 * so refreshing or sharing the link keeps it. Renders nothing for a single page.
 */
export function Pagination({ page, pathname, searchParams = {} }: Props) {
    if (page.totalPages <= 1) return null;
    const { number, totalPages, totalElements } = page;
    const hasPrevious = number > 0;
    const hasNext = number < totalPages - 1;
    // A page past the end (e.g. an old link) goes back to the last real page
    const previousIndex = Math.min(number - 1, totalPages - 1);

    return (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <p className="text-sm text-muted-foreground" aria-live="polite">
                Page {Math.min(number + 1, totalPages)} of {totalPages} · {totalElements} in total
            </p>
            <div className="flex gap-2">
                {hasPrevious ? (
                    <Button asChild variant="outline" size="sm">
                        <Link href={pageHref(pathname, searchParams, previousIndex)} rel="prev"><ChevronLeft /> Previous</Link>
                    </Button>
                ) : (
                    <Button variant="outline" size="sm" disabled><ChevronLeft /> Previous</Button>
                )}
                {hasNext ? (
                    <Button asChild variant="outline" size="sm">
                        <Link href={pageHref(pathname, searchParams, number + 1)} rel="next">Next <ChevronRight /></Link>
                    </Button>
                ) : (
                    <Button variant="outline" size="sm" disabled>Next <ChevronRight /></Button>
                )}
            </div>
        </nav>
    );
}
