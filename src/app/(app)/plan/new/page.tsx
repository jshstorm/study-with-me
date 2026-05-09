import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { db } from "@/lib/db";
import { isoDate, startOfDay } from "@/lib/plans";
import { requireUser } from "@/lib/session";

import { createPlan } from "@/app/plan/actions";

export default async function NewPlanPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const viewer = await requireUser();
  const { date: dateParam } = await searchParams;
  const today = isoDate(startOfDay());
  const initialDate = dateParam || today;

  // If a plan already exists for this date, jump straight to its editor.
  const existing = await db.plan.findUnique({
    where: { userId_date: { userId: viewer.id, date: startOfDay(initialDate) } },
    select: { id: true },
  });
  if (existing) {
    redirect(`/plan/${existing.id}`);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">새 plan 만들기</h1>
        <p className="text-sm text-muted-foreground">
          하루에 하나의 plan을 만들 수 있어요. 만든 후에 항목을 자유롭게 추가/수정할 수 있어요.
        </p>
      </div>

      <form action={createPlan} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="date">날짜</Label>
          <Input id="date" name="date" type="date" defaultValue={initialDate} required />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="title">제목 (선택)</Label>
          <Input
            id="title"
            name="title"
            maxLength={80}
            placeholder="예: 토익 D-30 / 자료구조 시험 준비"
          />
          <p className="text-xs text-muted-foreground">
            비워두면 날짜만 표시됩니다. 나중에 언제든 바꿀 수 있어요.
          </p>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium">공개 범위</legend>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
            <input
              type="radio"
              name="visibility"
              value="PUBLIC"
              defaultChecked
              className="mt-0.5"
            />
            <span className="flex flex-col gap-0.5">
              <span className="font-medium">공개</span>
              <span className="text-xs text-muted-foreground">
                팔로워 피드와 탐색에 노출됩니다. 다른 사람이 따라할 수 있어요.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
            <input type="radio" name="visibility" value="PRIVATE" className="mt-0.5" />
            <span className="flex flex-col gap-0.5">
              <span className="font-medium">비공개</span>
              <span className="text-xs text-muted-foreground">
                나만 볼 수 있어요. 언제든 공개로 전환할 수 있어요.
              </span>
            </span>
          </label>
        </fieldset>

        <Button type="submit" size="lg">
          plan 만들기
        </Button>
      </form>
    </div>
  );
}
