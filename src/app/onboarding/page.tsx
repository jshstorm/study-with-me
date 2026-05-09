import { redirect } from "next/navigation";

import { auth } from "@/auth";

import { OnboardingForm } from "./onboarding-form";

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.handle) {
    redirect("/feed");
  }

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">프로필을 만들어볼까요</h1>
          <p className="text-sm text-muted-foreground">
            다른 사람이 나를 찾고 팔로우할 수 있도록 핸들과 닉네임을 정해주세요.
          </p>
        </div>

        <OnboardingForm defaultNickname={session.user.name ?? undefined} />
      </div>
    </div>
  );
}
