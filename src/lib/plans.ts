import { db } from "@/lib/db";

/**
 * Returns midnight UTC of the given date (or today if omitted) so a Plan's
 * `date` column ignores time-of-day. We store DateTime @db.Date so any time
 * component is dropped at the DB level — but we still normalize on the client
 * side to keep equality checks consistent.
 */
export function startOfDay(input?: Date | string): Date {
  const d = input ? new Date(input) : new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** ProgressBar fill percentage. Returns 0 when no items exist. */
export function progressOf(
  items: { status: "PENDING" | "IN_PROGRESS" | "DONE" | "MISSED" }[],
): number {
  if (items.length === 0) return 0;
  const done = items.filter((i) => i.status === "DONE").length;
  return Math.round((done / items.length) * 100);
}

/**
 * Loads a Plan by id and asserts the viewer can mutate it. Throws an Error
 * (caught by the calling Server Action) when the viewer is not the owner.
 */
export async function loadOwnedPlan(planId: string, viewerId: string) {
  const plan = await db.plan.findUnique({
    where: { id: planId },
    select: { id: true, userId: true },
  });
  if (!plan) throw new Error("PLAN_NOT_FOUND");
  if (plan.userId !== viewerId) throw new Error("PLAN_FORBIDDEN");
  return plan;
}

/** Loads an item with its parent plan in a single query for ownership checks. */
export async function loadOwnedItem(itemId: string, viewerId: string) {
  const item = await db.planItem.findUnique({
    where: { id: itemId },
    select: { id: true, planId: true, status: true, plan: { select: { userId: true } } },
  });
  if (!item) throw new Error("ITEM_NOT_FOUND");
  if (item.plan.userId !== viewerId) throw new Error("ITEM_FORBIDDEN");
  return item;
}
