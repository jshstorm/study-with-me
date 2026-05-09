import { Heart, MessageCircle, UserPlus } from "lucide-react";
import Link from "next/link";

import { markAllNotificationsRead } from "@/app/notification/actions";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

type NotificationType = "FOLLOW" | "CLONE" | "COMMENT";

export default async function NotificationsPage() {
  const viewer = await requireUser();

  const notifications = await db.notification.findMany({
    where: { userId: viewer.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      type: true,
      planId: true,
      commentId: true,
      createdAt: true,
      readAt: true,
      actor: { select: { handle: true, nickname: true, image: true } },
    },
  });

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold">알림</h1>
        {unreadCount > 0 ? (
          <form action={markAllNotificationsRead}>
            <Button type="submit" variant="ghost" size="sm">
              모두 읽음
            </Button>
          </form>
        ) : null}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          아직 알림이 없어요. 누군가 팔로우하거나 plan을 따라하면 여기에 표시돼요.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={
                n.readAt
                  ? "flex items-start gap-3 rounded-lg border border-border bg-card p-3"
                  : "flex items-start gap-3 rounded-lg border border-primary/40 bg-primary/5 p-3"
              }
            >
              <Link href={n.actor.handle ? `/u/${n.actor.handle}` : "#"} className="shrink-0">
                <Avatar src={n.actor.image} name={n.actor.nickname ?? n.actor.handle} size={36} />
              </Link>
              <div className="flex flex-1 flex-col gap-0.5">
                <NotificationLine
                  type={n.type as NotificationType}
                  actorHandle={n.actor.handle}
                  actorNickname={n.actor.nickname}
                  planId={n.planId}
                />
                <span className="text-xs text-muted-foreground">{formatRelative(n.createdAt)}</span>
              </div>
              <NotificationIcon type={n.type as NotificationType} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NotificationLine({
  type,
  actorHandle,
  actorNickname,
  planId,
}: {
  type: NotificationType;
  actorHandle: string | null;
  actorNickname: string | null;
  planId: string | null;
}) {
  const actorLabel = actorNickname ?? actorHandle ?? "누군가";
  const actorLink = actorHandle ? (
    <Link href={`/u/${actorHandle}`} className="font-medium text-foreground hover:underline">
      {actorLabel}
    </Link>
  ) : (
    <span className="font-medium">{actorLabel}</span>
  );

  if (type === "FOLLOW") {
    return <p className="text-sm">{actorLink}님이 회원님을 팔로우하기 시작했어요.</p>;
  }
  if (type === "CLONE") {
    return (
      <p className="text-sm">
        {actorLink}님이 회원님의{" "}
        {planId ? (
          <Link href={`/plan/${planId}`} className="font-medium hover:underline">
            plan
          </Link>
        ) : (
          "plan"
        )}
        을 따라하기 시작했어요.
      </p>
    );
  }
  return (
    <p className="text-sm">
      {actorLink}님이 회원님의{" "}
      {planId ? (
        <Link href={`/plan/${planId}`} className="font-medium hover:underline">
          plan
        </Link>
      ) : (
        "plan"
      )}
      에 댓글을 남겼어요.
    </p>
  );
}

function NotificationIcon({ type }: { type: NotificationType }) {
  if (type === "FOLLOW") return <UserPlus className="size-4 text-sky-500" />;
  if (type === "CLONE") return <Heart className="size-4 text-rose-500" />;
  return <MessageCircle className="size-4 text-emerald-500" />;
}

function formatRelative(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const min = Math.round(diffMs / 60_000);
  if (min < 1) return "방금";
  if (min < 60) return `${min}분 전`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}시간 전`;
  const day = Math.round(hr / 24);
  if (day < 7) return `${day}일 전`;
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
}
