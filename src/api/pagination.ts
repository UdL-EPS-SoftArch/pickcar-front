import type { Resource } from "halfred";
import { getHal, mergeHalArray, type RequestOptions } from "./halClient";

type AuthSource = Parameters<typeof getHal>[1];

/** Spring Data REST `page` block. `number` is zero-based */
export type PageInfo = {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
};

export type Page<T> = { items: (T & Resource)[]; page: PageInfo };

export type PageRequest = {
    /** Zero-based, like the backend */
    page?: number;
    size?: number;
    /** e.g. "created,desc"; repeat for several fields */
    sort?: string | string[];
};

/** Default page size for lists */
export const DEFAULT_PAGE_SIZE = 20;

/**
 * Reads one page of a Spring Data REST collection (any PagingAndSortingRepository).
 * @param path collection or search path, e.g. "/users" or "/vehicles/search/findAvailable?pickupTime=…"
 * @param rel  key under _embedded, e.g. "users"
 */
export async function getPage<T>(path: string, rel: string, request: PageRequest, authProvider: AuthSource, options?: RequestOptions): Promise<Page<T>> {
    const [base, query = ""] = path.split("?");
    const params = new URLSearchParams(query);
    if (request.page !== undefined) params.set("page", String(request.page));
    if (request.size !== undefined) params.set("size", String(request.size));
    params.delete("sort");
    for (const sort of [request.sort ?? []].flat()) params.append("sort", sort);

    const search = params.toString();
    const resource = await getHal(search ? `${base}?${search}` : base, authProvider, options);
    const items = mergeHalArray<T>(resource.embeddedArray(rel) ?? []);
    const raw = resource.original() as { page?: Partial<PageInfo> };

    // Collections without paging (or an empty body) still get a consistent page block
    const size = raw.page?.size ?? request.size ?? items.length;
    return {
        items,
        page: {
            number: raw.page?.number ?? request.page ?? 0,
            size,
            totalElements: raw.page?.totalElements ?? items.length,
            totalPages: raw.page?.totalPages ?? (items.length > 0 ? 1 : 0),
        },
    };
}

/**
 * Turns `?page=` from the URL (one-based, for people) into the zero-based backend page.
 * Anything that is not a positive whole number means the first page.
 */
export function pageFromSearchParam(value: string | string[] | undefined): number {
    const n = Number(Array.isArray(value) ? value[0] : value);
    return Number.isInteger(n) && n >= 1 ? n - 1 : 0;
}

/** `?size=` from the URL, kept between 1 and 100 */
export function sizeFromSearchParam(value: string | string[] | undefined, fallback = DEFAULT_PAGE_SIZE): number {
    const n = Number(Array.isArray(value) ? value[0] : value);
    return Number.isInteger(n) && n >= 1 ? Math.min(n, 100) : fallback;
}
