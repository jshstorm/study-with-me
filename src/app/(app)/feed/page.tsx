import Link from "next/link";

import { FeedPlanItem } from "@/components/plan/feed-plan-item";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default async function FeedPage() {
  const viewer = await requireUser();

  const followingCount = await db.follow.count({ where: { followerId: viewer.id } });

  const plans = await db.plan.findMany({
    where: {
      visibility: "PUBLIC",
      user: { followedBy: { some: { followerId: viewer.id } } },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: 30,
    select: {
      id: true,
      title: true,
      date: true,
      createdAt: true,
      user: { select: { handle: true, nickname: true, image: true } },
      items: {
        orderBy: { order: "asc" },
        select: { id: true, title: true, status: true },
      },
      _count: { select: { clones: true } },
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-semibold">오늘의 피드</h1>
        <span className="text-xs text-muted-foreground">{followingCount}명 팔로잉</span>
      </div>

      {followingCount === 0 ? (
        <EmptyState
          title="아직 팔로우하는 사람이 없어요"
          body="탐색에서 마음에 드는 사람을 찾아 팔로우하면 그 사람의 plan이 여기에 표시돼요."
          ctaHref="/explore"
          ctaLabel="탐색으로 가기"
        />
      ) : plans.length === 0 ? (
        <EmptyState
          title="아직 새 plan이 없어요"
          body="팔로우 중인 사람들이 plan을 만들면 시간순으로 표시됩니다."
          ctaHref="/explore"
          ctaLabel="탐색에서 더 찾기"
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {plans.map((plan) => (
            <li key={plan.id}>
              <FeedPlanItem plan={plan} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmptyState({
  title,
  body,
  ctaHref,
  ctaLabel,
}: {
  title: string;
  body: string;
  ctaHref: string;
  ctaLabel: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border p-8 text-center">
      <h2 className="text-base font-medium">{title}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">{body}</p>
      <Button render={<Link href={ctaHref} />} size="sm" variant="outline">
        {ctaLabel}
      </Button>
    </div>
  );
}
