import { Bell } from "lucide-react";
import Link from "next/link";

import { signOut } from "@/auth";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { unreadNotificationCount } from "@/lib/notifications";
import { getViewer } from "@/lib/session";

export async function Header() {
  const viewer = await getViewer();
  const unread = viewer ? await unreadNotificationCount(viewer.id) : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
        <Link href="/feed" className="text-base font-semibold tracking-tight">
          Study With Me
        </Link>

        <nav className="hidden gap-6 text-sm text-muted-foreground sm:flex">
          <Link href="/feed" className="hover:text-foreground">
            피드
          </Link>
          <Link href="/explore" className="hover:text-foreground">
            탐색
          </Link>
          {viewer ? (
            <Link href="/me" className="hover:text-foreground">
              내 프로필
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          {viewer ? (
            <>
              <Button
                render={<Link href="/plan/new" />}
                size="sm"
                className="hidden sm:inline-flex"
              >
                오늘의 plan
              </Button>
              <Link
                href="/notifications"
                className="relative flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={unread > 0 ? `읽지 않은 알림 ${unread}개` : "알림"}
              >
                <Bell className="size-5" />
                {unread > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium leading-none text-destructive-foreground tabular-nums">
                    {unread > 99 ? "99+" : unread}
                  </span>
                ) : null}
              </Link>
              <Link
                href="/me"
                className="flex items-center gap-2 rounded-full p-1 hover:bg-muted"
                aria-label="내 프로필"
              >
                <Avatar src={viewer.image} name={viewer.nickname ?? viewer.name} size={28} />
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <Button type="submit" variant="ghost" size="sm">
                  로그아웃
                </Button>
              </form>
            </>
          ) : (
            <Button render={<Link href="/login" />} size="sm">
              로그인
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
