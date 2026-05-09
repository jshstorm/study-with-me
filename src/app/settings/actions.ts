"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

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
  // Header avatar caption uses session, but other pages reading from DB
  // will pick up the new nickname on next request.
  return { ok: true };
}
