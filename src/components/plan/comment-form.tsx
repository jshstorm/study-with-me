"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import { addComment } from "@/app/comment/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending ? "등록 중…" : "등록"}
    </Button>
  );
}

export function CommentForm({ planId }: { planId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        setError(null);
        const result = await addComment(planId, formData);
        if (result.ok) formRef.current?.reset();
        else setError(result.error);
      }}
      className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3"
    >
      <Textarea
        name="content"
        required
        maxLength={500}
        placeholder="응원 한 마디 남겨보세요…"
        className="min-h-16"
      />
      <div className="flex items-center justify-between gap-2">
        {error ? (
          <span className="text-xs text-destructive" role="alert">
            {error}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">최대 500자</span>
        )}
        <SubmitButton />
      </div>
    </form>
  );
}
