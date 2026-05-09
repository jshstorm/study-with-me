import { Users } from "lucide-react";
import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { progressOf } from "@/lib/plans";

type ItemStatus = "PENDING" | "IN_PROGRESS" | "DONE" | "MISSED";

export type FeedPlanItemPlan = {
  id: string;
  title: string | null;
  date: Date;
  createdAt: Date;
  user: { handle: string | null; nickname: string | null; image: string | null };
  items: { id: string; title: string; status: ItemStatus }[];
  _count: { clones: number };
};

export function FeedPlanItem({ plan }: { plan: FeedPlanItemPlan }) {
  const progress = progressOf(plan.items);
  const done = plan.items.filter((i) => i.status === "DONE").length;
  const previewItems = plan.items.slice(0, 3);
  const moreCount = plan.items.length - previewItems.length;

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <header className="flex items-center gap-2">
        <Link
          href={plan.user.handle ? `/u/${plan.user.handle}` : "#"}
          className="flex items-center gap-2 hover:opacity-80"
        >
          <Avatar src={plan.user.image} name={plan.user.nickname ?? plan.user.handle} size={32} />
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-medium">{plan.user.nickname ?? plan.user.handle}</span>
            <span className="text-xs text-muted-foreground">
              @{plan.user.handle ?? "unknown"} · {formatRelative(plan.createdAt)}
            </span>
          </div>
        </Link>
        <span className="ml-auto text-xs text-muted-foreground">{formatShortDate(plan.date)}</span>
      </header>

      <Link
        href={`/plan/${plan.id}`}
        className="flex flex-col gap-3 hover:bg-muted/30 -m-1 p-1 rounded-lg transition-colors"
      >
        <p className="text-base font-medium leading-snug">{plan.title?.trim() || "오늘의 plan"}</p>

        {previewItems.length > 0 ? (
          <ul className="flex flex-col gap-1.5 rounded-lg border border-border/60 bg-muted/30 p-3 text-sm">
            {previewItems.map((item) => (
              <li key={item.id} className="flex items-center gap-2 text-foreground/90">
                <span
                  className={
                    item.status === "DONE"
                      ? "inline-flex size-3.5 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground"
                      : "inline-flex size-3.5 shrink-0 rounded-sm border border-border bg-background"
                  }
                  aria-hidden
                >
                  {item.status === "DONE" ? (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="size-2.5">
                      <path
                        fillRule="evenodd"
                        d="M16.7 5.3a1 1 0 010 1.4l-7 7a1 1 0 01-1.4 0l-3-3a1 1 0 011.4-1.4L9 11.6l6.3-6.3a1 1 0 011.4 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : null}
                </span>
                <span
                  className={item.status === "DONE" ? "text-muted-foreground line-through" : ""}
                >
                  {item.title}
                </span>
              </li>
            ))}
            {moreCount > 0 ? (
              <li className="text-xs text-muted-foreground">+{moreCount}개 더</li>
            ) : null}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">아직 항목이 없어요.</p>
        )}

        <div className="flex items-center gap-2 text-xs">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-[width] duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="tabular-nums text-muted-foreground">
            {done}/{plan.items.length}
          </span>
          {plan._count.clones > 0 ? (
            <span className="flex items-center gap-0.5 text-muted-foreground">
              <Users className="size-3" />
              {plan._count.clones}
            </span>
          ) : null}
        </div>
      </Link>
    </article>
  );
}

function formatShortDate(date: Date): string {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  const dow = days[date.getUTCDay()];
  return `${m}월 ${d}일 (${dow})`;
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
