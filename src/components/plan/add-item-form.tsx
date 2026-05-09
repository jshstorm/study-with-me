"use client";

import { Plus } from "lucide-react";
import { useRef } from "react";
import { useFormStatus } from "react-dom";

import { addItem } from "@/app/plan/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      <Plus />
      추가
    </Button>
  );
}

export function AddItemForm({ planId }: { planId: string }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        const result = await addItem(planId, formData);
        if (result.ok) formRef.current?.reset();
      }}
      className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3"
    >
      <Input name="title" required maxLength={120} placeholder="할 일을 입력하고 Enter…" />
      <div className="flex gap-2">
        <Input name="subjectTag" maxLength={24} placeholder="과목 (선택)" className="flex-1" />
        <Input
          name="estimatedMin"
          type="number"
          min={0}
          max={999}
          placeholder="분"
          className="w-20"
        />
        <SubmitButton />
      </div>
    </form>
  );
}
