/** Canonical plate key for exact DB match: uppercase A–Z and digits only */
export function normalizePlate(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export type MatchStatus = "matched" | "not_found" | "ambiguous" | "error";
