"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { storage, StorageError } from "@/lib/storage";

export type ActionResult = { ok: true } | { ok: false; error: string };

const NICKNAME_MIN = 1;
const NICKNAME_MAX = 24;
const BIO_MAX = 160;

export async function updateProfile(formData: FormData): Promise<ActionResult> {
  const viewer = await requireUser();

  const nickname = String(formData.get("nickname") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();

  if (nickname.length < NICKNAME_MIN || nickname.length > NICKNAME_MAX) {
    return { ok: false, error: "닉네임은 1~24자로 입력해주세요." };
  }
  if (bio.length > BIO_MAX) {
    return { ok: false, error: "소개는 160자 이내로 입력해주세요." };
  }

  await db.user.update({
    where: { id: viewer.id },
    data: { nickname, bio: bio || null },
  });

  revalidatePath(`/u/${viewer.handle}`);
  revalidatePath("/me");
  return { ok: true };
}

/**
 * Replaces the viewer's avatar with the uploaded file. The previous image
 * is deleted only if it was hosted by our local storage driver — leaving
 * Google OAuth URLs alone.
 */
export async function updateAvatar(formData: FormData): Promise<ActionResult> {
  const viewer = await requireUser();
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "사진 파일을 골라주세요." };
  }

  try {
    const stored = await storage.putImage({ folder: viewer.id, file });
    const previous = await db.user.findUnique({
      where: { id: viewer.id },
      select: { image: true },
    });
    await db.user.update({
      where: { id: viewer.id },
      data: { image: stored.url },
    });
    if (previous?.image && previous.image !== stored.url) {
      await storage.deleteByUrl(previous.image);
    }
    revalidatePath(`/u/${viewer.handle}`);
    revalidatePath("/me");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (err) {
    if (err instanceof StorageError) {
      return { ok: false, error: err.message };
    }
    throw err;
  }
}

/** Resets to "no avatar" — UI then renders the initial fallback. */
export async function removeAvatar(): Promise<ActionResult> {
  const viewer = await requireUser();
  const previous = await db.user.findUnique({
    where: { id: viewer.id },
    select: { image: true },
  });
  await db.user.update({ where: { id: viewer.id }, data: { image: null } });
  if (previous?.image) {
    await storage.deleteByUrl(previous.image);
  }
  revalidatePath(`/u/${viewer.handle}`);
  revalidatePath("/me");
  revalidatePath("/", "layout");
  return { ok: true };
}
