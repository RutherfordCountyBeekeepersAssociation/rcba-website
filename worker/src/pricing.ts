export type RegistrationType = "individual" | "family";

// Cents. Mirrors src/lib/bee-school-2027.ts — keep in sync.
export const SCHOOL_2027_PRICING: Record<RegistrationType, number> = {
  individual: 7500,
  family: 14000,
};
