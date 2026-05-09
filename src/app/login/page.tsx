import Link from "next/link";
import { redirect } from "next/navigation";

import { signIn, auth } from "@/auth";
import { Button } from "@/components/ui/button";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  if (session?.user) {
    redirect(session.user.handle ? "/feed" : "/onboarding");
  }
  const { callbackUrl } = await searchParams;

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center px-6">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col gap-2 text-center">
          <Link href="/" className="text-base font-semibold tracking-tight">
            Study With Me
          </Link>
          <h1 className="text-2xl font-semibold">로그인</h1>
          <p className="text-sm text-muted-foreground">
            Google 계정으로 시작하세요. 첫 로그인 시 핸들과 닉네임을 정합니다.
          </p>
        </div>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: callbackUrl ?? "/feed" });
          }}
        >
          <Button type="submit" size="lg" className="w-full">
            Google로 계속하기
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          계속 진행하면{" "}
          <Link href="/terms" className="underline">
            이용약관
          </Link>
          과{" "}
          <Link href="/privacy" className="underline">
            개인정보 처리방침
          </Link>
          에 동의하는 것으로 간주됩니다.
        </p>
      </div>
    </div>
  );
}
