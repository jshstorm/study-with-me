"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { devSignIn, type DevSignInResult } from "./actions";

type State = DevSignInResult | null;

async function action(_prev: State, formData: FormData): Promise<State> {
  return devSignIn(formData);
}

export function DevLoginForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(action, null);
  const error = state && !state.ok ? state.error : null;

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="dev-email" className="text-xs text-muted-foreground">
          Dev only — 이메일만 입력하면 자동으로 가입/로그인됩니다.
        </Label>
        <Input
          id="dev-email"
          name="email"
          type="email"
          required
          placeholder="me@dev.local"
          autoComplete="email"
        />
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "로그인 중…" : "Dev 로그인"}
      </Button>
    </form>
  );
}
