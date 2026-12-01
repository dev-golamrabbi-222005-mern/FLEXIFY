import { NextResponse } from "next/server";

export const DEMO_ACCOUNT_EMAILS = new Set([
  "user@flexify.com",
  "coach@flexify.com",
  "admin@flexify.com",
]);

export function isDemoAccount(email?: string | null): boolean {
  if (!email) return false;
  return DEMO_ACCOUNT_EMAILS.has(email.toLowerCase().trim());
}

/**
 * Blocks mutating or destructive operations initiated by public demo accounts.
 * Allows read-only exploration (GET) and non-destructive previews while keeping
 * persisted database records safe from unauthorized modification.
 */
export function guardDemoMutation(email?: string | null): NextResponse | null {
  if (!isDemoAccount(email)) return null;

  return NextResponse.json(
    {
      message:
        "Demo Sandbox Mode: Modifying or deleting persisted data is restricted to protect platform integrity.",
      error:
        "Demo Sandbox Mode: Modifying or deleting persisted data is restricted to protect platform integrity.",
      isDemoRestricted: true,
    },
    { status: 403 }
  );
}
