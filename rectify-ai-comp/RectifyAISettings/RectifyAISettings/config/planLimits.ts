/**
 * Central configuration for plan-based feature limits.
 * Single source of truth — update here when plans change.
 *
 * The backend returns personaLimit dynamically, but this config provides
 * fallback defaults and the canCreatePersona() utility.
 */

export const PLAN_LIMITS = {
  free: {
    maxPersonas: 5,
  },
  pro: {
    maxPersonas: Infinity,
  },
  alpha: {
    maxPersonas: Infinity,
  },
  enterprise: {
    maxPersonas: Infinity,
  },
} as const;

export type PlanType = keyof typeof PLAN_LIMITS;

/** Normalise any API plan string to a known PlanType (default: "free") */
export function normalizePlan(raw?: string | null): PlanType {
  if (!raw) return "free";
  const lower = raw.toLowerCase() as PlanType;
  return lower in PLAN_LIMITS ? lower : "free";
}

/** Get the persona creation limit for a given plan */
export function getPersonaLimit(plan?: string | null): number {
  return PLAN_LIMITS[normalizePlan(plan)].maxPersonas;
}

/**
 * Check whether a user can create another persona.
 *
 * If a backend-provided `personaLimit` is available, uses that.
 * Otherwise, falls back to the local PLAN_LIMITS config.
 */
export function canCreatePersona(
  plan?: string | null,
  currentCount: number = 0,
  backendPersonaLimit?: number,
): boolean {
  const limit =
    backendPersonaLimit !== undefined && backendPersonaLimit !== null
      ? backendPersonaLimit
      : getPersonaLimit(plan);
  if (limit === Infinity || limit === -1) return true;
  return currentCount < limit;
}
