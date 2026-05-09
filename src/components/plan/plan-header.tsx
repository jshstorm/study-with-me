"use client";

import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { deletePlan, togglePlanVisibility, updatePlanTitle } from "@/app/plan/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type PlanVisibility = "PUBLIC" | "PRIVATE";

export function PlanHeader({
  planId,
  title,
  date,
  visibility,
  progressPercent,
  itemCount,
  doneCount,
  canEdit,
}: {
  planId: string;
  title: string | null;
  date: Date;
  visibility: PlanVisibility;
  progressPercent: number;
  itemCount: number;
  doneCount: number;
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const dateLabel = formatKoreanDate(date);

  return (
    <header className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {dateLabel}
        </span>
        {canEdit ? (
          <div className="flex items-center gap-1">
            <form
              action={async () => {
                await togglePlanVisibility(planId);
              }}
            >
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                aria-label={visibility === "PUBLIC" ? "비공개로 전환" : "공개로 전환"}
              >
                {visibility === "PUBLIC" ? (
                  <>
                    <Eye />
                    공개
                  </>
                ) : (
                  <>
                    <EyeOff />
                    비공개
                  </>
                )}
              </Button>
            </form>
            <form
              action={async () => {
                if (typeof window !== "undefined" && !window.confirm("이 plan을 삭제할까요?")) {
                  return;
                }
                await deletePlan(planId);
              }}
            >
              <Button
                type="submit"
                variant="ghost"
                size="icon-sm"
                aria-label="plan 삭제"
                className="text-destructive"
              >
                <Trash2 />
              </Button>
            </form>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">
            {visibility === "PUBLIC" ? "공개" : "비공개"}
          </span>
        )}
      </div>

      {editing && canEdit ? (
        <form
          action={async (formData) => {
            await updatePlanTitle(planId, formData);
            setEditing(false);
          }}
          className="flex gap-2"
        >
          <Input
            name="title"
            defaultValue={title ?? ""}
            maxLength={80}
            placeholder="제목 (선택)"
            autoFocus
          />
          <Button type="submit" size="sm">
            저장
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
            취소
          </Button>
        </form>
      ) : (
        <div className="flex items-baseline gap-2">
          <h1 className="text-2xl font-semibold">{title?.trim() || "오늘의 plan"}</h1>
          {canEdit ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setEditing(true)}
              aria-label="제목 수정"
            >
              <Pencil />
            </Button>
          ) : null}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {doneCount} / {itemCount} 완료
          </span>
          <span>{progressPercent}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-primary transition-[width] duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </header>
  );
}

function formatKoreanDate(date: Date): string {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  const dow = days[date.getUTCDay()];
  return `${y}년 ${m}월 ${d}일 (${dow})`;
}
