import { Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddItemForm } from "@/components/plan/add-item-form";
import { CloneButton } from "@/components/plan/clone-button";
import { CommentSection } from "@/components/plan/comment-section";
import { PlanHeader } from "@/components/plan/plan-header";
import { PlanItemRow } from "@/components/plan/plan-item-row";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { progressOf } from "@/lib/plans";
import { getViewer } from "@/lib/session";

export default async function PlanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const plan = await db.plan.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, handle: true, nickname: true, image: true } },
      items: {
        orderBy: { order: "asc" },
        include: {
          photos: {
            orderBy: { order: "asc" },
            select: { id: true, url: true, caption: true },
          },
        },
      },
      source: {
        select: {
          id: true,
          title: true,
          user: { select: { handle: true, nickname: true, image: true } },
        },
      },
      _count: { select: { clones: true } },
    },
  });
  if (!plan) notFound();

  const viewer = await getViewer();
  const isOwner = viewer?.id === plan.userId;
  // Private plans are only visible to the owner.
  if (plan.visibility === "PRIVATE" && !isOwner) notFound();

  const progress = progressOf(plan.items);
  const doneCount = plan.items.filter((i) => i.status === "DONE").length;
  const cloneCount = plan._count.clones;
  const canClone = !isOwner && plan.visibility === "PUBLIC";

  return (
    <div className="flex flex-col gap-6">
      <PlanHeader
        planId={plan.id}
        title={plan.title}
        date={plan.date}
        visibility={plan.visibility}
        progressPercent={progress}
        itemCount={plan.items.length}
        doneCount={doneCount}
        canEdit={isOwner}
      />

      {!isOwner ? (
        <div className="flex items-start justify-between gap-3">
          <Link
            href={plan.user.handle ? `/u/${plan.user.handle}` : "#"}
            className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-card p-3 hover:bg-muted"
          >
            <Avatar src={plan.user.image} name={plan.user.nickname ?? plan.user.handle} size={32} />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{plan.user.nickname ?? plan.user.handle}</span>
              <span className="text-xs text-muted-foreground">
                @{plan.user.handle ?? "unknown"}의 plan
              </span>
            </div>
            {cloneCount > 0 ? (
              <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="size-3.5" />
                {cloneCount}
              </span>
            ) : null}
          </Link>
          {canClone ? (
            viewer ? (
              <CloneButton sourcePlanId={plan.id} />
            ) : (
              <Button render={<Link href={`/login?callbackUrl=/plan/${plan.id}`} />} size="sm">
                로그인하고 따라하기
              </Button>
            )
          ) : null}
        </div>
      ) : cloneCount > 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
          <Users className="size-4" />
          <span>
            <span className="font-medium text-foreground">{cloneCount}명</span>이 이 plan을 따라하고
            있어요
          </span>
        </div>
      ) : null}

      {plan.source ? (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-card/50 p-3 text-xs text-muted-foreground">
          <Avatar
            src={plan.source.user.image}
            name={plan.source.user.nickname ?? plan.source.user.handle}
            size={20}
          />
          <span>
            <Link
              href={`/plan/${plan.source.id}`}
              className="font-medium text-foreground hover:underline"
            >
              @{plan.source.user.handle ?? "unknown"}
            </Link>
            의 plan을 따라하는 중
          </span>
        </div>
      ) : null}

      {plan.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          {isOwner
            ? "아직 항목이 없어요. 아래 폼으로 첫 할 일을 추가해보세요."
            : "아직 항목이 없어요."}
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {plan.items.map((item, index) => (
            <PlanItemRow
              key={item.id}
              item={item}
              canEdit={isOwner}
              isFirst={index === 0}
              isLast={index === plan.items.length - 1}
            />
          ))}
        </ul>
      )}

      {isOwner ? <AddItemForm planId={plan.id} /> : null}

      <CommentSection planId={plan.id} viewerId={viewer?.id ?? null} planOwnerId={plan.userId} />
    </div>
  );
}
