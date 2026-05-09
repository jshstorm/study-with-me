"use server";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";

const HANDLE_PATTERN = /^[a-z0-9](?:[a-z0-9_.]{1,18}[a-z0-9])?$/;
const RESERVED_HANDLES = new Set([
  "admin",
  "api",
  "app",
  "explore",
  "feed",
  "login",
  "logout",
  "me",
  "onboarding",
  "plan",
  "profile",
  "settings",
  "studywithme",
  "u",
]);

export type OnboardingResult = { ok: true } | { ok: false; error: string };

export async function completeOnboarding(formData: FormData): Promise<OnboardingResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, error: "로그인이 필요합니다." };
  }
  if (session.user.handle) {
    // Already onboarded — no-op.
    redirect("/feed");
  }

  const handleRaw = String(formData.get("handle") ?? "")
    .trim()
    .toLowerCase();
  const nicknameRaw = String(formData.get("nickname") ?? "").trim();
  const bioRaw = String(formData.get("bio") ?? "").trim();

  if (!HANDLE_PATTERN.test(handleRaw)) {
    return {
      ok: false,
      error: "핸들은 3~20자, 영소문자·숫자·_·.만 사용할 수 있어요.",
    };
  }
  if (RESERVED_HANDLES.has(handleRaw)) {
    return { ok: false, error: "이미 예약된 핸들이에요. 다른 이름을 골라주세요." };
  }
  if (nicknameRaw.length < 1 || nicknameRaw.length > 24) {
    return { ok: false, error: "닉네임은 1~24자로 입력해주세요." };
  }
  if (bioRaw.length > 160) {
    return { ok: false, error: "소개는 160자 이내로 입력해주세요." };
  }

  const taken = await db.user.findUnique({
    where: { handle: handleRaw },
    select: { id: true },
  });
  if (taken) {
    return { ok: false, error: "이미 사용 중인 핸들이에요." };
  }

  await db.user.update({
    where: { id: session.user.id },
    data: {
      handle: handleRaw,
      nickname: nicknameRaw,
      bio: bioRaw || null,
    },
  });

  redirect("/feed");
}
