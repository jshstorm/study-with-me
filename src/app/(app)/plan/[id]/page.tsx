import Link from "next/link";
import { notFound } from "next/navigation";

import { AddItemForm } from "@/components/plan/add-item-form";
import { PlanHeader } from "@/components/plan/plan-header";
import { PlanItemRow } from "@/components/plan/plan-item-row";
import { Avatar } from "@/components/ui/avatar";
import { db } from "@/lib/db";
import { progressOf } from "@/lib/plans";
import { getViewer } from "@/lib/session";

export default async function PlanDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const plan = await db.plan.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, handle: true, nickname: true, image: true } },
      items: { orderBy: { order: "asc" } },
    },
  });
  if (!plan) notFound();

  const viewer = await getViewer();
  const isOwner = viewer?.id === plan.userId;
  // Private plans are only visible to the owner.
  if (plan.visibility === "PRIVATE" && !isOwner) notFound();

  const progress = progressOf(plan.items);
  const doneCount = plan.items.filter((i) => i.status === "DONE").length;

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
        <Link
          href={plan.user.handle ? `/u/${plan.user.handle}` : "#"}
          className="flex items-center gap-2 rounded-lg border border-border bg-card p-3 hover:bg-muted"
        >
          <Avatar src={plan.user.image} name={plan.user.nickname ?? plan.user.handle} size={32} />
          <div className="flex flex-col">
            <span className="text-sm font-medium">{plan.user.nickname ?? plan.user.handle}</span>
            <span className="text-xs text-muted-foreground">
              @{plan.user.handle ?? "unknown"}의 plan
            </span>
          </div>
        </Link>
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
    </div>
  );
}
