"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";

import { deleteComment } from "@/app/comment/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CommentDeleteButton({
  commentId,
  className,
}: {
  commentId: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label="댓글 삭제"
      disabled={pending}
      className={cn("text-muted-foreground hover:text-destructive", className)}
      onClick={() => {
        if (typeof window !== "undefined" && !window.confirm("이 댓글을 삭제할까요?")) return;
        startTransition(async () => {
          await deleteComment(commentId);
        });
      }}
    >
      <Trash2 />
    </Button>
  );
}
