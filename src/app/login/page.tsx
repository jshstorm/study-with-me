import Link from "next/link";
import { redirect } from "next/navigation";

import { signIn, auth } from "@/auth";
import { Button } from "@/components/ui/button";

import { DevLoginForm } from "./dev-login-form";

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
  const isDev = process.env.NODE_ENV === "development";
  const hasGoogle = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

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

        {hasGoogle ? (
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
        ) : (
          <p className="rounded-md border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
            Google 로그인이 아직 설정되지 않았어요. <code>AUTH_GOOGLE_ID</code> /{" "}
            <code>AUTH_GOOGLE_SECRET</code>를 <code>.env</code>에 채워주세요.
          </p>
        )}

        {isDev ? (
          <>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">또는</span>
              </div>
            </div>
            <DevLoginForm />
          </>
        ) : null}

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
