"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export type ActionResult = { ok: true } | { ok: false; error: string };

async function revalidateFollowViews(targetHandle: string | null, viewerHandle: string | null) {
  // Both profile pages show counts, and the viewer's feed depends on the
  // following list.
  if (targetHandle) revalidatePath(`/u/${targetHandle}`);
  if (viewerHandle) revalidatePath(`/u/${viewerHandle}`);
  revalidatePath("/feed");
}

export async function followUser(targetUserId: string): Promise<ActionResult> {
  const viewer = await requireUser();
  if (viewer.id === targetUserId) {
    return { ok: false, error: "자기 자신은 팔로우할 수 없어요." };
  }

  const target = await db.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, handle: true },
  });
  if (!target) return { ok: false, error: "사용자를 찾을 수 없어요." };

  // upsert via createMany skipDuplicates so concurrent clicks don't 500.
  await db.follow.createMany({
    data: { followerId: viewer.id, followingId: target.id },
    skipDuplicates: true,
  });

  await revalidateFollowViews(target.handle, viewer.handle);
  return { ok: true };
}

export async function unfollowUser(targetUserId: string): Promise<ActionResult> {
  const viewer = await requireUser();
  if (viewer.id === targetUserId) {
    return { ok: false, error: "자기 자신은 팔로우할 수 없어요." };
  }

  const target = await db.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, handle: true },
  });
  if (!target) return { ok: false, error: "사용자를 찾을 수 없어요." };

  await db.follow
    .delete({
      where: {
        followerId_followingId: {
          followerId: viewer.id,
          followingId: target.id,
        },
      },
    })
    // Already unfollowed — treat as success.
    .catch(() => null);

  await revalidateFollowViews(target.handle, viewer.handle);
  return { ok: true };
}
