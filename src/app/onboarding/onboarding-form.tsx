"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { completeOnboarding, type OnboardingResult } from "./actions";

type State = OnboardingResult | null;

async function action(_prev: State, formData: FormData): Promise<State> {
  return completeOnboarding(formData);
}

export function OnboardingForm({ defaultNickname }: { defaultNickname?: string }) {
  const [state, formAction, pending] = useActionState<State, FormData>(action, null);
  const error = state && !state.ok ? state.error : null;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="handle">핸들</Label>
        <div className="flex items-stretch gap-2">
          <span className="inline-flex items-center rounded-lg border border-border bg-muted px-3 text-sm text-muted-foreground">
            studywith.me/u/
          </span>
          <Input
            id="handle"
            name="handle"
            required
            minLength={3}
            maxLength={20}
            pattern="[a-z0-9][a-z0-9_.]{1,18}[a-z0-9]"
            placeholder="my_handle"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          3~20자, 영소문자·숫자·_·.만. 한 번 정하면 바꾸기 어려워요.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nickname">닉네임</Label>
        <Input
          id="nickname"
          name="nickname"
          required
          maxLength={24}
          defaultValue={defaultNickname}
          placeholder="피드에 표시될 이름"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="bio">한 줄 소개 (선택)</Label>
        <Textarea
          id="bio"
          name="bio"
          maxLength={160}
          placeholder="공부 중인 시험·언어·취미 등 자유롭게"
        />
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "저장 중…" : "시작하기"}
      </Button>
    </form>
  );
}
