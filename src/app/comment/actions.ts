"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { requireUser } from "@/lib/session";

export type ActionResult = { ok: true } | { ok: false; error: string };

const COMMENT_MAX = 500;

export async function addComment(planId: string, formData: FormData): Promise<ActionResult> {
  const viewer = await requireUser();
  const content = String(formData.get("content") ?? "")
    .trim()
    .slice(0, COMMENT_MAX);
  if (!content) return { ok: false, error: "댓글 내용을 입력해주세요." };

  // Confirm the plan exists AND is visible to the viewer (PUBLIC or own).
  const plan = await db.plan.findUnique({
    where: { id: planId },
    select: { id: true, userId: true, visibility: true },
  });
  if (!plan) return { ok: false, error: "plan을 찾을 수 없어요." };
  if (plan.visibility === "PRIVATE" && plan.userId !== viewer.id) {
    return { ok: false, error: "비공개 plan에는 댓글을 달 수 없어요." };
  }

  const created = await db.comment.create({
    data: { planId, userId: viewer.id, content },
    select: { id: true },
  });

  // Notify the plan owner that someone commented on their plan.
  await createNotification({
    userId: plan.userId,
    actorId: viewer.id,
    type: "COMMENT",
    planId,
    commentId: created.id,
  });

  revalidatePath(`/plan/${planId}`);
  return { ok: true };
}

export async function deleteComment(commentId: string): Promise<ActionResult> {
  const viewer = await requireUser();

  const comment = await db.comment.findUnique({
    where: { id: commentId },
    select: { id: true, planId: true, userId: true, plan: { select: { userId: true } } },
  });
  if (!comment) return { ok: false, error: "댓글을 찾을 수 없어요." };

  // Allow deletion by the comment author OR the plan owner (mod power).
  const isAuthor = comment.userId === viewer.id;
  const isPlanOwner = comment.plan.userId === viewer.id;
  if (!isAuthor && !isPlanOwner) {
    return { ok: false, error: "권한이 없어요." };
  }

  await db.comment.delete({ where: { id: commentId } });
  revalidatePath(`/plan/${comment.planId}`);
  return { ok: true };
}
