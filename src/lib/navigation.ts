import { CompanyRole, Role } from "@/types/user";

export type NavLink = {
    href: string;
    label: string;
    /** Only shown to company staff with one of these company roles */
    companyRoles?: CompanyRole[];
};

// Routes follow README → "Routes by Role". Most pages arrive in later issues.
const PUBLIC_LINKS: NavLink[] = [
    { href: "/", label: "Home" },
    { href: "/company/register", label: "Rent out your fleet" },
];

const ROLE_LINKS: Record<Role, NavLink[]> = {
    DRIVER: [
        { href: "/search", label: "Search" },
        { href: "/me/bookings", label: "My bookings" },
        { href: "/me/documents", label: "Documents" },
        { href: "/me/notifications", label: "Notifications" },
    ],
    COMPANY_STAFF: [
        { href: "/company/bookings", label: "Bookings" },
        { href: "/company/vehicles", label: "Vehicles" },
        { href: "/company/pickup-points", label: "Pickup points" },
        { href: "/company/incidents", label: "Incidents" },
        // The backend does not return companyRole yet (pickcar-API #171), so this stays hidden until it does
        { href: "/company/staff", label: "Staff", companyRoles: ["OWNER"] },
    ],
    ADMIN: [
        { href: "/admin", label: "Dashboard" },
        { href: "/admin/drivers", label: "Drivers" },
        { href: "/admin/companies", label: "Companies" },
        { href: "/admin/vehicles", label: "Vehicles" },
        { href: "/admin/incidents", label: "Incidents" },
        { href: "/admin/audit", label: "Audit" },
    ],
};

/** Links for the header: public ones when logged out, the role's ones when logged in */
export function navLinksFor(role: Role | null, companyRole: CompanyRole | null = null): NavLink[] {
    if (!role) return PUBLIC_LINKS;
    return ROLE_LINKS[role].filter(
        (link) => !link.companyRoles || (companyRole !== null && link.companyRoles.includes(companyRole)),
    );
}

/** A link is active on its own page and, except for section roots, on its subpages */
export function isActive(pathname: string, href: string): boolean {
    if (href === "/" || href === "/admin") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
}
