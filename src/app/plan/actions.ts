"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { loadOwnedItem, loadOwnedPlan, startOfDay } from "@/lib/plans";
import { requireUser } from "@/lib/session";
import { storage, StorageError } from "@/lib/storage";

export type ActionResult = { ok: true } | { ok: false; error: string };

const TITLE_MAX = 80;
const ITEM_TITLE_MAX = 120;
const SUBJECT_MAX = 24;

function trim(value: FormDataEntryValue | null, max: number): string {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

function revalidatePlanViews(
  plan: { id: string; userId: string; date?: Date | string },
  handle?: string | null,
) {
  revalidatePath(`/plan/${plan.id}`);
  revalidatePath("/feed");
  revalidatePath("/me");
  if (handle) revalidatePath(`/u/${handle}`);
}

// ─── Plan ────────────────────────────────────────────────────────────────────

/**
 * Creates today's plan for the viewer (or returns the existing one — the
 * (userId, date) unique constraint enforces "one plan per day").
 */
export async function createPlan(formData: FormData): Promise<void> {
  const viewer = await requireUser();
  const dateRaw = trim(formData.get("date"), 10);
  const title = trim(formData.get("title"), TITLE_MAX) || null;
  const visibility = formData.get("visibility") === "PRIVATE" ? "PRIVATE" : "PUBLIC";

  const date = startOfDay(dateRaw || undefined);

  const existing = await db.plan.findUnique({
    where: { userId_date: { userId: viewer.id, date } },
    select: { id: true },
  });
  if (existing) {
    redirect(`/plan/${existing.id}`);
  }

  const created = await db.plan.create({
    data: { userId: viewer.id, date, title, visibility },
    select: { id: true, userId: true, date: true },
  });
  revalidatePlanViews(created, viewer.handle);
  redirect(`/plan/${created.id}`);
}

export async function updatePlanTitle(planId: string, formData: FormData): Promise<ActionResult> {
  const viewer = await requireUser();
  await loadOwnedPlan(planId, viewer.id);
  const title = trim(formData.get("title"), TITLE_MAX) || null;
  await db.plan.update({ where: { id: planId }, data: { title } });
  revalidatePlanViews({ id: planId, userId: viewer.id }, viewer.handle);
  return { ok: true };
}

export async function togglePlanVisibility(planId: string): Promise<ActionResult> {
  const viewer = await requireUser();
  await loadOwnedPlan(planId, viewer.id);
  const current = await db.plan.findUniqueOrThrow({
    where: { id: planId },
    select: { visibility: true },
  });
  const next = current.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC";
  await db.plan.update({ where: { id: planId }, data: { visibility: next } });
  revalidatePlanViews({ id: planId, userId: viewer.id }, viewer.handle);
  return { ok: true };
}

export async function deletePlan(planId: string): Promise<void> {
  const viewer = await requireUser();
  await loadOwnedPlan(planId, viewer.id);
  await db.plan.delete({ where: { id: planId } });
  revalidatePlanViews({ id: planId, userId: viewer.id }, viewer.handle);
  redirect("/me");
}

/**
 * "Follow" / "이 plan 따라하기": copies a public plan's items into a fresh
 * plan owned by the viewer for the given date (defaults to today). All item
 * statuses reset to PENDING. The new plan stores `sourcePlanId` so we can
 * show attribution and count followers on the original.
 */
export async function clonePlan(
  sourcePlanId: string,
  targetDateIso?: string,
): Promise<ActionResult> {
  const viewer = await requireUser();

  const source = await db.plan.findUnique({
    where: { id: sourcePlanId },
    include: { items: { orderBy: { order: "asc" } } },
  });
  if (!source) return { ok: false, error: "원본 plan을 찾을 수 없어요." };
  if (source.userId === viewer.id) {
    return { ok: false, error: "자기 plan은 따라할 수 없어요." };
  }
  if (source.visibility !== "PUBLIC") {
    return { ok: false, error: "비공개 plan은 따라할 수 없어요." };
  }

  const date = startOfDay(targetDateIso || undefined);

  const conflict = await db.plan.findUnique({
    where: { userId_date: { userId: viewer.id, date } },
    select: { id: true },
  });
  if (conflict) {
    return {
      ok: false,
      error: "선택한 날짜에 이미 plan이 있어요. 먼저 정리하거나 다른 날짜를 골라주세요.",
    };
  }

  const newPlan = await db.plan.create({
    data: {
      userId: viewer.id,
      date,
      title: source.title,
      visibility: "PUBLIC",
      sourcePlanId: source.id,
      items: {
        create: source.items.map((item) => ({
          order: item.order,
          title: item.title,
          subjectTag: item.subjectTag,
          estimatedMin: item.estimatedMin,
          // status defaults to PENDING; completedAt left null
        })),
      },
    },
    select: { id: true, userId: true },
  });

  // Notify the source plan's owner that someone is following their plan.
  await createNotification({
    userId: source.userId,
    actorId: viewer.id,
    type: "CLONE",
    planId: source.id,
  });

  revalidatePlanViews(newPlan, viewer.handle);
  // Also bump the source plan view since its clone count changed.
  revalidatePath(`/plan/${source.id}`);
  redirect(`/plan/${newPlan.id}`);
}

// ─── PlanItem ────────────────────────────────────────────────────────────────

export async function addItem(planId: string, formData: FormData): Promise<ActionResult> {
  const viewer = await requireUser();
  await loadOwnedPlan(planId, viewer.id);
  const title = trim(formData.get("title"), ITEM_TITLE_MAX);
  if (!title) return { ok: false, error: "할 일 제목을 입력해주세요." };
  const subjectTag = trim(formData.get("subjectTag"), SUBJECT_MAX) || null;
  const estimatedRaw = trim(formData.get("estimatedMin"), 5);
  const estimatedMin = estimatedRaw ? Math.max(0, Math.min(999, Number(estimatedRaw) || 0)) : null;

  // Append at the end: order = current max + 1
  const last = await db.planItem.findFirst({
    where: { planId },
    orderBy: { order: "desc" },
    select: { order: true },
  });
  await db.planItem.create({
    data: {
      planId,
      order: (last?.order ?? -1) + 1,
      title,
      subjectTag,
      estimatedMin,
    },
  });
  revalidatePlanViews({ id: planId, userId: viewer.id }, viewer.handle);
  return { ok: true };
}

export async function updateItem(itemId: string, formData: FormData): Promise<ActionResult> {
  const viewer = await requireUser();
  const item = await loadOwnedItem(itemId, viewer.id);

  const title = trim(formData.get("title"), ITEM_TITLE_MAX);
  if (!title) return { ok: false, error: "제목은 비워둘 수 없어요." };
  const subjectTag = trim(formData.get("subjectTag"), SUBJECT_MAX) || null;
  const estimatedRaw = trim(formData.get("estimatedMin"), 5);
  const estimatedMin = estimatedRaw ? Math.max(0, Math.min(999, Number(estimatedRaw) || 0)) : null;

  await db.planItem.update({
    where: { id: itemId },
    data: { title, subjectTag, estimatedMin },
  });
  revalidatePlanViews({ id: item.planId, userId: viewer.id }, viewer.handle);
  return { ok: true };
}

/**
 * Toggles between PENDING and DONE. Sets/clears completedAt to mirror status.
 * IN_PROGRESS / MISSED are not exposed in the MVP toggle UI.
 */
export async function toggleItem(itemId: string): Promise<ActionResult> {
  const viewer = await requireUser();
  const item = await loadOwnedItem(itemId, viewer.id);
  const nextStatus = item.status === "DONE" ? "PENDING" : "DONE";

  await db.planItem.update({
    where: { id: itemId },
    data: {
      status: nextStatus,
      completedAt: nextStatus === "DONE" ? new Date() : null,
    },
  });
  revalidatePlanViews({ id: item.planId, userId: viewer.id }, viewer.handle);
  return { ok: true };
}

export async function deleteItem(itemId: string): Promise<ActionResult> {
  const viewer = await requireUser();
  const item = await loadOwnedItem(itemId, viewer.id);
  await db.planItem.delete({ where: { id: itemId } });
  revalidatePlanViews({ id: item.planId, userId: viewer.id }, viewer.handle);
  return { ok: true };
}

/** Move an item one slot up or down by swapping `order` with its neighbor. */
export async function moveItem(itemId: string, direction: "up" | "down"): Promise<ActionResult> {
  const viewer = await requireUser();
  const item = await db.planItem.findUnique({
    where: { id: itemId },
    select: { id: true, planId: true, order: true, plan: { select: { userId: true } } },
  });
  if (!item) return { ok: false, error: "항목을 찾을 수 없어요." };
  if (item.plan.userId !== viewer.id) return { ok: false, error: "권한이 없어요." };

  const neighbor = await db.planItem.findFirst({
    where: {
      planId: item.planId,
      order: direction === "up" ? { lt: item.order } : { gt: item.order },
    },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
    select: { id: true, order: true },
  });
  if (!neighbor) return { ok: true }; // already at edge — no-op

  // Swap orders inside a transaction with a temp value to avoid the unique
  // (planId, order) collision if we ever add that index later.
  await db.$transaction([
    db.planItem.update({ where: { id: item.id }, data: { order: -1 - item.order } }),
    db.planItem.update({ where: { id: neighbor.id }, data: { order: item.order } }),
    db.planItem.update({ where: { id: item.id }, data: { order: neighbor.order } }),
  ]);

  revalidatePlanViews({ id: item.planId, userId: viewer.id }, viewer.handle);
  return { ok: true };
}

// ─── ItemPhoto ───────────────────────────────────────────────────────────────

const PHOTO_CAPTION_MAX = 40;
const PHOTO_PER_ITEM_MAX = 6;

export async function addItemPhoto(itemId: string, formData: FormData): Promise<ActionResult> {
  const viewer = await requireUser();
  const item = await loadOwnedItem(itemId, viewer.id);

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "사진 파일을 골라주세요." };
  }
  const caption = trim(formData.get("caption"), PHOTO_CAPTION_MAX) || null;

  const existing = await db.itemPhoto.count({ where: { itemId } });
  if (existing >= PHOTO_PER_ITEM_MAX) {
    return { ok: false, error: `사진은 항목당 최대 ${PHOTO_PER_ITEM_MAX}장까지 올릴 수 있어요.` };
  }

  try {
    const stored = await storage.putImage({ folder: viewer.id, file });
    await db.itemPhoto.create({
      data: { itemId, url: stored.url, caption, order: existing },
    });
    revalidatePlanViews({ id: item.planId, userId: viewer.id }, viewer.handle);
    return { ok: true };
  } catch (err) {
    if (err instanceof StorageError) {
      return { ok: false, error: err.message };
    }
    throw err;
  }
}

export async function deleteItemPhoto(photoId: string): Promise<ActionResult> {
  const viewer = await requireUser();
  const photo = await db.itemPhoto.findUnique({
    where: { id: photoId },
    select: {
      id: true,
      url: true,
      item: { select: { planId: true, plan: { select: { userId: true } } } },
    },
  });
  if (!photo) return { ok: false, error: "사진을 찾을 수 없어요." };
  if (photo.item.plan.userId !== viewer.id) {
    return { ok: false, error: "권한이 없어요." };
  }

  await db.itemPhoto.delete({ where: { id: photoId } });
  await storage.deleteByUrl(photo.url);
  revalidatePlanViews({ id: photo.item.planId, userId: viewer.id }, viewer.handle);
  return { ok: true };
}
