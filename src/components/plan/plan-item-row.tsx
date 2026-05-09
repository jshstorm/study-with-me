"use client";

import { ChevronDown, ChevronUp, Pencil, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";

import { deleteItem, moveItem, toggleItem, updateItem } from "@/app/plan/actions";
import { ItemPhotoGallery, type ItemPhotoView } from "@/components/plan/item-photo-gallery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type ItemStatus = "PENDING" | "IN_PROGRESS" | "DONE" | "MISSED";

export type PlanItemRowItem = {
  id: string;
  title: string;
  subjectTag: string | null;
  estimatedMin: number | null;
  status: ItemStatus;
  photos: ItemPhotoView[];
};

export function PlanItemRow({
  item,
  canEdit,
  isFirst,
  isLast,
}: {
  item: PlanItemRowItem;
  canEdit: boolean;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const done = item.status === "DONE";

  function handleToggle() {
    if (!canEdit) return;
    startTransition(async () => {
      await toggleItem(item.id);
    });
  }

  if (editing && canEdit) {
    return (
      <li className="rounded-lg border border-border bg-card p-3">
        <form
          action={async (formData: FormData) => {
            await updateItem(item.id, formData);
            setEditing(false);
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`title-${item.id}`}>제목</Label>
            <Input
              id={`title-${item.id}`}
              name="title"
              defaultValue={item.title}
              required
              maxLength={120}
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`tag-${item.id}`}>과목 (선택)</Label>
              <Input
                id={`tag-${item.id}`}
                name="subjectTag"
                defaultValue={item.subjectTag ?? ""}
                maxLength={24}
                placeholder="수학"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`est-${item.id}`}>예상 시간(분)</Label>
              <Input
                id={`est-${item.id}`}
                name="estimatedMin"
                type="number"
                min={0}
                max={999}
                defaultValue={item.estimatedMin ?? ""}
                placeholder="30"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              취소
            </Button>
            <Button type="submit" size="sm">
              저장
            </Button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={cn(
        "group flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors",
        done && "bg-muted/40",
        pending && "opacity-60",
      )}
    >
      <button
        type="button"
        onClick={handleToggle}
        disabled={!canEdit || pending}
        aria-pressed={done}
        aria-label={done ? "완료 해제" : "완료 처리"}
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border-2 transition-colors",
          done
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-background hover:border-primary",
          !canEdit && "cursor-default",
        )}
      >
        {done ? (
          <svg viewBox="0 0 20 20" fill="currentColor" className="size-3.5">
            <path
              fillRule="evenodd"
              d="M16.7 5.3a1 1 0 010 1.4l-7 7a1 1 0 01-1.4 0l-3-3a1 1 0 011.4-1.4L9 11.6l6.3-6.3a1 1 0 011.4 0z"
              clipRule="evenodd"
            />
          </svg>
        ) : null}
      </button>

      <div className="flex flex-1 flex-col gap-1.5">
        <p className={cn("text-sm leading-snug", done && "text-muted-foreground line-through")}>
          {item.title}
        </p>
        {item.subjectTag || item.estimatedMin ? (
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {item.subjectTag ? (
              <span className="rounded-full bg-muted px-2 py-0.5">{item.subjectTag}</span>
            ) : null}
            {item.estimatedMin ? <span>{item.estimatedMin}분</span> : null}
          </div>
        ) : null}
        <ItemPhotoGallery itemId={item.id} photos={item.photos} canEdit={canEdit} />
      </div>

      {canEdit ? (
        <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 sm:opacity-100">
          <form
            action={async () => {
              await moveItem(item.id, "up");
            }}
          >
            <Button
              type="submit"
              variant="ghost"
              size="icon-sm"
              aria-label="위로 이동"
              disabled={isFirst}
            >
              <ChevronUp />
            </Button>
          </form>
          <form
            action={async () => {
              await moveItem(item.id, "down");
            }}
          >
            <Button
              type="submit"
              variant="ghost"
              size="icon-sm"
              aria-label="아래로 이동"
              disabled={isLast}
            >
              <ChevronDown />
            </Button>
          </form>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="수정"
            onClick={() => setEditing(true)}
          >
            <Pencil />
          </Button>
          <form
            action={async () => {
              await deleteItem(item.id);
            }}
          >
            <Button
              type="submit"
              variant="ghost"
              size="icon-sm"
              aria-label="삭제"
              className="text-destructive"
            >
              <Trash2 />
            </Button>
          </form>
        </div>
      ) : null}
    </li>
  );
}
