import { Car, Cog, MapPin, Users } from "lucide-react";
import { Money } from "@/components/money";
import { firstPhoto, titleCase, type Vehicle } from "@/types/vehicle";

/** One search result. Links to the vehicle page once it exists (#24) */
export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
    const photo = firstPhoto(vehicle);
    const name = `${vehicle.brand} ${vehicle.model}`;

    return (
        <li data-testid="vehicle-card" className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm sm:flex-row">
            <div className="flex h-40 items-center justify-center bg-muted sm:h-auto sm:w-48 sm:shrink-0">
                {photo ? (
                    // Photos are external URLs stored by companies; next/image would need every host configured
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt={name} className="h-full w-full object-cover" />
                ) : (
                    <Car aria-hidden="true" className="size-12 text-muted-foreground" />
                )}
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">
                <div>
                    <h3 className="font-display text-lg font-semibold">{name}</h3>
                    <p className="text-sm text-muted-foreground">
                        {[vehicle.year, vehicle.category && titleCase(vehicle.category)].filter(Boolean).join(" · ")}
                    </p>
                </div>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {vehicle.seats != null && <li className="flex items-center gap-1"><Users aria-hidden="true" className="size-4" /> {vehicle.seats} seats</li>}
                    {vehicle.transmission && <li className="flex items-center gap-1"><Cog aria-hidden="true" className="size-4" /> {titleCase(vehicle.transmission)}</li>}
                    {vehicle.pickupPointId != null && (
                        // The backend has no PickupPoint entity yet (#1, gap B8): only its number
                        <li className="flex items-center gap-1"><MapPin aria-hidden="true" className="size-4" /> Pickup point {vehicle.pickupPointId}</li>
                    )}
                </ul>
                <p className="mt-auto text-right">
                    <Money cents={vehicle.dailyPriceCents} className="font-display text-xl font-semibold" />
                    <span className="text-sm text-muted-foreground"> / day</span>
                </p>
            </div>
        </li>
    );
}
