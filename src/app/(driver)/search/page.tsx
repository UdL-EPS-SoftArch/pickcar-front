import type { Metadata } from "next";
import { CalendarSearch, CircleAlert } from "lucide-react";
import { VehicleService } from "@/api/vehicleApi";
import { isApiError } from "@/api/apiError";
import { pageFromSearchParam, sizeFromSearchParam, type Page } from "@/api/pagination";
import { serverAuthProvider } from "@/lib/authProvider";
import { dateRangeErrors } from "@/lib/dates";
import { param, searchFormValues } from "@/lib/search";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import type { Vehicle } from "@/types/vehicle";
import { SearchFilters } from "./search-filters";
import { VehicleCard } from "./vehicle-card";

export const metadata: Metadata = { title: "Search" };

/** Exact text from RF-CON-07 (README → Key Screens) */
const NO_RESULTS = "No vehicles available for the selected dates";

type SearchParams = Record<string, string | string[] | undefined>;

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

function formatDate(iso: string): string {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? iso : dateFormat.format(date);
}

type Outcome =
    | { kind: "missing" }
    | { kind: "invalid"; messages: string[] }
    | { kind: "results"; result: Page<Vehicle> };

async function runSearch(params: SearchParams): Promise<Outcome> {
    const location = param(params, "location")?.trim();
    const start = param(params, "start");
    const end = param(params, "end");
    if (!location || !start || !end) return { kind: "missing" };

    // The REST search does not check the date rules yet (#1, gap B9), so check them here.
    // Dates that do not parse go to the backend, which answers with its own 400 error.
    const values = searchFormValues(params);
    if (values.pickup && values.dropoff) {
        const errors = dateRangeErrors(values.pickup, values.dropoff);
        const messages = [errors.pickup, errors.dropoff].filter((m): m is string => !!m);
        if (messages.length) return { kind: "invalid", messages };
    }

    try {
        const result = await new VehicleService(serverAuthProvider).search({
            pickupTime: start,
            returnTime: end,
            transmission: param(params, "transmission"),
            category: param(params, "category"),
            maxDailyPriceCents: param(params, "maxDailyPriceCents"),
            page: pageFromSearchParam(params.page),
            size: sizeFromSearchParam(params.size, 10),
        });
        return { kind: "results", result };
    } catch (error) {
        if (isApiError(error) && error.status === 400) return { kind: "invalid", messages: [error.message] };
        throw error;
    }
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const params = await searchParams;
    const defaults = searchFormValues(params);
    const outcome = await runSearch(params);
    const location = param(params, "location")?.trim();
    const start = param(params, "start");
    const end = param(params, "end");

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-semibold">Available cars</h1>
                    {location && start && end && (
                        <p className="text-sm text-muted-foreground" data-testid="search-summary">
                            {location} · {formatDate(start)} → {formatDate(end)}
                        </p>
                    )}
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[18rem_1fr] lg:items-start">
                {/* Remount when the URL changes (e.g. Back), so the form shows the current filters */}
                <SearchFilters key={JSON.stringify(defaults)} defaults={defaults} />

                <section aria-label="Results" className="space-y-4">
                    {location && (
                        <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
                            Showing cars from every pickup point. Filtering by location arrives with pickup points.
                        </p>
                    )}

                    {outcome.kind === "missing" && (
                        <EmptyState icon={<CalendarSearch />} title="Choose where and when"
                                    description="Enter a location and your pickup and return dates to see the cars available." />
                    )}

                    {outcome.kind === "invalid" && (
                        <div role="alert" data-testid="search-error"
                             className="flex gap-2 rounded-xl border border-coral/60 bg-coral/10 p-4 text-sm">
                            <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-coral" />
                            <div>
                                <p className="font-semibold">The search could not be run</p>
                                {outcome.messages.map((message) => <p key={message}>{message}</p>)}
                            </div>
                        </div>
                    )}

                    {outcome.kind === "results" && (outcome.result.items.length === 0 ? (
                        <EmptyState title={NO_RESULTS} description="Try other dates or remove some filters." />
                    ) : (
                        <>
                            <ul className="space-y-4">
                                {outcome.result.items.map((vehicle) => <VehicleCard key={vehicle.uri ?? vehicle.plate} vehicle={vehicle} />)}
                            </ul>
                            <Pagination page={outcome.result.page} pathname="/search" searchParams={params} />
                        </>
                    ))}
                </section>
            </div>
        </div>
    );
}
