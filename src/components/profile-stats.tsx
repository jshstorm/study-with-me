import { Award, CheckCircle2, Clock, Flame } from "lucide-react";

import { db } from "@/lib/db";
import { computeStreaks, formatDuration } from "@/lib/stats";

/**
 * Server component that computes streak/study-time stats for a user.
 * Visitor view: only counts PUBLIC plans. Owner view: counts all plans.
 */
export async function ProfileStats({
  userId,
  includePrivate,
}: {
  userId: string;
  includePrivate: boolean;
}) {
  const visibilityFilter = includePrivate ? {} : { visibility: "PUBLIC" as const };

  const [planDates, doneItems] = await Promise.all([
    db.plan.findMany({
      where: { userId, ...visibilityFilter },
      select: { date: true },
    }),
    db.planItem.findMany({
      where: {
        status: "DONE",
        plan: { userId, ...visibilityFilter },
      },
      select: { estimatedMin: true },
    }),
  ]);

  const { current, longest } = computeStreaks(planDates.map((p) => p.date));
  const completedCount = doneItems.length;
  const totalMinutes = doneItems.reduce((sum, item) => sum + (item.estimatedMin ?? 0), 0);

  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Stat
        icon={<Flame className="size-4 text-orange-500" />}
        label="현재 streak"
        value={`${current}일`}
      />
      <Stat
        icon={<Award className="size-4 text-amber-500" />}
        label="최장 streak"
        value={`${longest}일`}
      />
      <Stat
        icon={<CheckCircle2 className="size-4 text-emerald-500" />}
        label="완료한 항목"
        value={`${completedCount}`}
      />
      <Stat
        icon={<Clock className="size-4 text-sky-500" />}
        label="누적 학습 시간"
        value={totalMinutes > 0 ? formatDuration(totalMinutes) : "—"}
      />
    </dl>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <div className="flex size-9 items-center justify-center rounded-lg bg-muted">{icon}</div>
      <div className="flex flex-col">
        <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</dt>
        <dd className="text-sm font-semibold tabular-nums">{value}</dd>
      </div>
    </div>
  );
}
