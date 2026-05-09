"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { updateProfile, type ActionResult } from "../actions";

type State = (ActionResult & { saved?: boolean }) | null;

async function action(_prev: State, formData: FormData): Promise<State> {
  const result = await updateProfile(formData);
  if (result.ok) return { ok: true, saved: true };
  return result;
}

export function ProfileForm({
  defaultNickname,
  defaultBio,
}: {
  defaultNickname: string;
  defaultBio: string;
}) {
  const [state, formAction, pending] = useActionState<State, FormData>(action, null);
  const error = state && !state.ok ? state.error : null;
  const saved = state && state.ok && state.saved;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nickname">닉네임</Label>
        <Input
          id="nickname"
          name="nickname"
          required
          maxLength={24}
          defaultValue={defaultNickname}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="bio">한 줄 소개</Label>
        <Textarea id="bio" name="bio" maxLength={160} defaultValue={defaultBio} />
        <p className="text-xs text-muted-foreground">최대 160자</p>
      </div>

      <div className="flex items-center justify-between gap-2">
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : saved ? (
          <p className="text-sm text-emerald-600" role="status">
            저장되었어요.
          </p>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "저장 중…" : "저장"}
        </Button>
      </div>
    </form>
  );
}
