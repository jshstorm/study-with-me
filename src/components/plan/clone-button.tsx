"use client";

import { Copy } from "lucide-react";
import { useTransition, useState } from "react";

import { clonePlan } from "@/app/plan/actions";
import { Button } from "@/components/ui/button";

export function CloneButton({ sourcePlanId }: { sourcePlanId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await clonePlan(sourcePlanId);
      // On success the action calls redirect() and we never reach here. On
      // failure it returns { ok: false, error }.
      if (result && !result.ok) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button type="button" size="sm" onClick={handleClick} disabled={pending}>
        <Copy />
        {pending ? "복사 중…" : "이 plan 따라하기"}
      </Button>
      {error ? (
        <p className="max-w-[16rem] text-right text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
