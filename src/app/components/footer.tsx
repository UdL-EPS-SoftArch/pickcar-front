import { Logo } from "@/components/brand/logo";
import { BRAND_NAME, COMPANY_NAME } from "@/lib/brand";

export default function Footer() {
    return (
        <footer className="border-t bg-card">
            <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <Logo />
                <p className="text-sm text-muted-foreground">
                    {BRAND_NAME} by {COMPANY_NAME} · © {new Date().getFullYear()} {COMPANY_NAME}
                </p>
            </div>
        </footer>
    );
}
