import { useState, useEffect, useCallback, useRef } from "react";
import { normalizeUserDetails } from "../utils/normalizeUserDetails";

export interface UserDetails {
  email: string;
  firstName: string;
  lastName: string;
  name?: string;
  userName?: string;
  currentPlan: string;
  stripeCustomerId?: string;
  planStartDate?: string;
  planExpiryDate?: string;
  remainingDays?: number;
  personaLimit?: number;
  planSource?: string;
  phoenixUserId?: string;
  [key: string]: any;
}

/**
 * Shared hook to fetch and cache user details from the backend.
 *
 * - Fetches user profile from /api10/user/details/:email
 * - Fetches plan info from /api10/payment/plan-status (authoritative source)
 * - Merges both into a single UserDetails object
 * - Exposes a `refresh()` for manual re-fetch
 * - Automatically aborts in-flight requests on unmount
 *
 * @param initialUser  optional seed data (e.g. from parent props)
 */
export function useUserDetails(initialUser?: any) {
  const [user, setUser] = useState<UserDetails | null>(
    initialUser ? normalizeUserDetails(initialUser) : null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchUser = useCallback(async () => {
    const email = localStorage.getItem("LoginEmail");
    const token = localStorage.getItem("phoenixLoginToken");
    if (!email || !token) return;

    // Abort any previous in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    setLoading(true);
    setError(null);
    try {
      // Fetch user profile and plan status in parallel
      const [profileRes, planRes] = await Promise.all([
        fetch(`${process.env.REACT_APP_SERVER}/api10/user/details/${email}`, {
          headers,
          signal: controller.signal,
        }),
        fetch(`${process.env.REACT_APP_SERVER}/api10/payment/plan-status`, {
          headers,
          signal: controller.signal,
        }).catch(() => null), // plan-status is optional; don't fail if unavailable
      ]);

      if (!profileRes.ok) throw new Error(`HTTP ${profileRes.status}`);
      const profileData = await profileRes.json();

      // Merge plan-status data (authoritative for plan info) with profile data
      let planData: any = {};
      if (planRes && planRes.ok) {
        planData = await planRes.json();
      }

      // Plan-status fields override profile fields (authoritative source)
      const merged = {
        ...profileData,
        ...planData, // currentPlan, personaLimit, remainingDays, etc.
      };

      const normalizedData = normalizeUserDetails(merged);
      setUser(normalizedData);
      return normalizedData;
    } catch (err: any) {
      if (err.name !== "AbortError") {
        setError(err.message || "Failed to fetch user details");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
    return () => abortRef.current?.abort();
  }, [fetchUser]);

  return { user, loading, error, refresh: fetchUser };
}
