"use server";

import { AuthError } from "next-auth";

import { signIn } from "@/auth";

export type DevSignInResult = { ok: true } | { ok: false; error: string };

export async function devSignIn(formData: FormData): Promise<DevSignInResult> {
  if (process.env.NODE_ENV !== "development") {
    return { ok: false, error: "Dev 로그인은 개발 환경에서만 사용할 수 있습니다." };
  }

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!email || !email.includes("@")) {
    return { ok: false, error: "올바른 이메일을 입력해주세요." };
  }

  try {
    // Pass redirectTo so Auth.js handles the post-login navigation. After login
    // the onboarding gate in /lib/session decides whether to bounce to
    // /onboarding or stay on /feed.
    await signIn("dev", { email, redirectTo: "/feed" });
    return { ok: true };
  } catch (err) {
    // Auth.js throws a NEXT_REDIRECT internally on success; let it propagate.
    if (err instanceof AuthError) {
      return { ok: false, error: err.message };
    }
    throw err;
  }
}
