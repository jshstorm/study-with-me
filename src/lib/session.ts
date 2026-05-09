import { redirect } from "next/navigation";

import { auth } from "@/auth";

/**
 * Returns the current viewer (logged-in user) or null. Use in pages that show
 * different content for guests vs. members but don't require auth.
 */
export async function getViewer() {
  const session = await auth();
  return session?.user ?? null;
}

/**
 * Requires a logged-in user with a completed profile (handle set).
 * - No session → /login
 * - Session but no handle → /onboarding
 */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (!session.user.handle) {
    redirect("/onboarding");
  }
  return session.user as typeof session.user & { handle: string };
}

/**
 * Like requireUser but only enforces a session — the user may not have
 * picked a handle yet. Used by /onboarding itself.
 */
export async function requireSession() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session.user;
}
