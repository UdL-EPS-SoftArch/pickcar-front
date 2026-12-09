"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DateTimeRangePicker } from "@/components/date-time-range-picker";
import { searchHref } from "@/lib/search";
import { searchSchema, type SearchValues } from "@/lib/validation";
import { CATEGORIES, TRANSMISSIONS, titleCase } from "@/types/vehicle";

type Props = {
    /** Current filters, read from the URL */
    defaults: SearchValues;
};

/** Filters form. Applying it changes the URL, and the server page reloads the results */
function FiltersForm({ defaults, idPrefix, onApplied }: Props & { idPrefix: string; onApplied?: () => void }) {
    const router = useRouter();
    const form = useForm<SearchValues>({ resolver: zodResolver(searchSchema), defaultValues: defaults });
    const { register, handleSubmit, formState: { errors } } = form;
    const id = (name: string) => `${idPrefix}${name}`;

    const onSubmit: SubmitHandler<SearchValues> = (values) => {
        router.push(searchHref(values));
        onApplied?.();
    };

    const selectClass = "h-11 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Search filters" className="grid gap-4">
            <div className="grid gap-1.5">
                <Label htmlFor={id("location")}>Where</Label>
                <Input id={id("location")} className="h-11" aria-invalid={!!errors.location}
                       aria-describedby={errors.location ? id("location-error") : undefined} {...register("location")} />
                {errors.location && <p id={id("location-error")} role="alert" className="text-sm text-destructive">{errors.location.message}</p>}
            </div>

            <DateTimeRangePicker form={form} idPrefix={idPrefix} className="sm:grid-cols-1" />

            <div className="grid gap-1.5">
                <Label htmlFor={id("transmission")}>Transmission</Label>
                <select id={id("transmission")} className={selectClass} {...register("transmission")}>
                    <option value="">Any</option>
                    {TRANSMISSIONS.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
                </select>
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor={id("category")}>Category</Label>
                <select id={id("category")} className={selectClass} {...register("category")}>
                    <option value="">Any</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c === "SUV" ? "SUV" : titleCase(c)}</option>)}
                </select>
            </div>

            <div className="grid gap-1.5">
                <Label htmlFor={id("maxPrice")}>Max price per day (€)</Label>
                <Input id={id("maxPrice")} inputMode="decimal" placeholder="Any" className="h-11"
                       aria-invalid={!!errors.maxPrice} aria-describedby={errors.maxPrice ? id("maxPrice-error") : undefined}
                       {...register("maxPrice")} />
                {errors.maxPrice && <p id={id("maxPrice-error")} role="alert" className="text-sm text-destructive">{errors.maxPrice.message}</p>}
            </div>

            <Button type="submit" className="h-11 font-semibold">Apply filters</Button>
        </form>
    );
}

/** Sidebar on desktop, drawer on phones. The drawer's form only exists while it is open */
export function SearchFilters({ defaults }: Props) {
    return (
        <>
            <aside className="hidden lg:block">
                <div className="sticky top-20 rounded-xl border bg-card p-4">
                    <h2 className="mb-4 font-display text-lg font-semibold">Filters</h2>
                    <FiltersForm defaults={defaults} idPrefix="" />
                </div>
            </aside>
            <MobileFilters defaults={defaults} />
        </>
    );
}

function MobileFilters({ defaults }: Props) {
    const [open, setOpen] = useState(false);
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden"><SlidersHorizontal /> Filters</Button>
            </SheetTrigger>
            <SheetContent side="left" className="overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                    <SheetDescription>Change where, when and what you are looking for.</SheetDescription>
                </SheetHeader>
                <div className="px-4 pb-6">
                    <FiltersForm defaults={defaults} idPrefix="m-" onApplied={() => setOpen(false)} />
                </div>
            </SheetContent>
        </Sheet>
    );
}
