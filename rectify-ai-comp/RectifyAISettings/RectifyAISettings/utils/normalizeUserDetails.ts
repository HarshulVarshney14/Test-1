/**
 * Normalize raw user details from the API into a safe-to-use shape.
 * Guards against null/undefined fields that would otherwise crash the UI.
 *
 * Handles both old and new backend field names for backwards compatibility:
 *   stripeCoustomerId / stripeCustomerId → stripeCustomerId
 *   planExp / planExpiryDate             → planExpiryDate
 *   planStartdate / planStartDate        → planStartDate
 *
 * NOTE: The backend auto-downgrades expired plans to "free", so
 * no frontend-side expiration logic is needed.
 */
export function normalizeUserDetails(raw: any) {
  if (!raw || typeof raw !== "object") {
    return {
      email: localStorage.getItem("LoginEmail") || "",
      firstName: "",
      lastName: "",
      name: "",
      currentPlan: "free",
      stripeCustomerId: null,
      planStartDate: null,
      planExpiryDate: null,
      remainingDays: null,
      personaLimit: 1,
      planSource: null,
    };
  }

  return {
    ...raw,
    currentPlan: raw.currentPlan?.toLowerCase() || "free",
    firstName: raw.firstName || "",
    lastName: raw.lastName || "",
    name: raw.name || raw.userName || "",
    email: raw.email || localStorage.getItem("LoginEmail") || "",
    // Handle old → new field name migration
    stripeCustomerId: raw.stripeCustomerId || raw.stripeCoustomerId || null,
    planStartDate: raw.planStartDate || raw.planStartdate || null,
    planExpiryDate: raw.planExpiryDate || raw.planExp || null,
    remainingDays: raw.remainingDays ?? null,
    personaLimit: raw.personaLimit ?? 1,
    planSource: raw.planSource || null,
  };
}
