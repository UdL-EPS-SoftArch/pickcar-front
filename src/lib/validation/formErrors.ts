import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiError } from "@/api/apiError";

/**
 * Shows the backend's per-field validation errors (ApiError.fieldErrors) under the
 * matching inputs of a react-hook-form form.
 *
 * Only properties listed in `fields` are applied: the backend may report errors on
 * properties the form does not have (e.g. `role`).
 *
 * @returns true if at least one error was shown under a field. When false, show
 *          `error.message` as a form-level error instead.
 */
export function applyApiFieldErrors<T extends FieldValues>(
    error: ApiError,
    setError: UseFormSetError<T>,
    fields: readonly Path<T>[],
): boolean {
    let shown = false;
    for (const [property, message] of Object.entries(error.fieldErrors ?? {})) {
        const field = fields.find((name) => name === property);
        if (field) {
            setError(field, { type: "server", message });
            shown = true;
        }
    }
    return shown;
}
