import { Users } from "lucide-react";
import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { progressOf } from "@/lib/plans";
import { cn } from "@/lib/utils";

type PlanVisibility = "PUBLIC" | "PRIVATE";
type ItemStatus = "PENDING" | "IN_PROGRESS" | "DONE" | "MISSED";

export type PlanCardPlan = {
  id: string;
  title: string | null;
  date: Date;
  visibility: PlanVisibility;
  sourcePlanId?: string | null;
  items: { status: ItemStatus }[];
  user?: { handle: string | null; nickname: string | null; image: string | null };
  _count?: { clones: number };
};

export function PlanCard({
  plan,
  showVisibility = false,
  showAuthor = false,
}: {
  plan: PlanCardPlan;
  showVisibility?: boolean;
  showAuthor?: boolean;
}) {
  const progress = progressOf(plan.items);
  const done = plan.items.filter((i) => i.status === "DONE").length;
  const cloneCount = plan._count?.clones ?? 0;
  const author = showAuthor ? plan.user : undefined;

  return (
    <Link
      href={`/plan/${plan.id}`}
      className={cn(
        "flex flex-col gap-2 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-muted",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        {author ? (
          <span className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <Avatar src={author.image} name={author.nickname ?? author.handle} size={18} />
            <span className="truncate font-medium text-foreground">
              {author.nickname ?? author.handle}
            </span>
            <span className="truncate">@{author.handle ?? "unknown"}</span>
          </span>
        ) : (
          <span className="text-xs font-medium text-muted-foreground">
            {formatShortDate(plan.date)}
          </span>
        )}
        <div className="flex items-center gap-1.5">
          {plan.sourcePlanId ? (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-primary">
              따라하기
            </span>
          ) : null}
          {showVisibility && plan.visibility === "PRIVATE" ? (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
              비공개
            </span>
          ) : null}
        </div>
      </div>
      {author ? (
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
          {formatShortDate(plan.date)}
        </span>
      ) : null}
      <p className="text-sm font-medium leading-snug">{plan.title?.trim() || "오늘의 plan"}</p>
      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-primary transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">
          {done}/{plan.items.length}
        </span>
        {cloneCount > 0 ? (
          <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
            <Users className="size-3" />
            {cloneCount}
          </span>
        ) : null}
      </div>
    </Link>
  );
}

function formatShortDate(date: Date): string {
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const dow = days[date.getUTCDay()];
  return `${m}월 ${d}일 (${dow})`;
}
