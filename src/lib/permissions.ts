import { CompanyRole, User } from "@/types/user";

// Company actions by companyRole (README → "Access rules"). UX only: the backend
// decides in the end (pickcar-API #171). The backend does not return companyRole yet,
// so until it does company staff only get the read-only actions.
export type CompanyAction = "viewFleet" | "manageFleet" | "manageStaff";

const ALLOWED: Record<CompanyAction, CompanyRole[]> = {
    viewFleet: ["OWNER", "FLEET_MANAGER", "AGENT", "ACCOUNTANT"],
    manageFleet: ["OWNER", "FLEET_MANAGER"],
    manageStaff: ["OWNER"],
};

/** Whether a user can do a company action. Always false for drivers, admins and anonymous users. */
export function can(user: Pick<User, "role" | "companyRole"> | null | undefined, action: CompanyAction): boolean {
    if (user?.role !== "COMPANY_STAFF") return false;
    if (action === "viewFleet") return true;
    return user.companyRole != null && ALLOWED[action].includes(user.companyRole);
}
