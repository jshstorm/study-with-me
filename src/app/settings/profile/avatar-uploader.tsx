"use client";

import { useRef, useState, useTransition } from "react";

import { removeAvatar, updateAvatar } from "@/app/settings/actions";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function AvatarUploader({
  currentImage,
  name,
}: {
  currentImage: string | null;
  name: string | null;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // Local optimistic preview so the user sees their pick immediately.
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const displayUrl = previewUrl ?? currentImage;

  function pickFile() {
    fileRef.current?.click();
  }

  function onFileChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setPreviewUrl(URL.createObjectURL(file));

    const formData = new FormData();
    formData.set("avatar", file);

    startTransition(async () => {
      const result = await updateAvatar(formData);
      if (!result.ok) {
        setError(result.error);
        setPreviewUrl(null);
      }
      // Clear input so picking the same file again still fires onChange
      if (fileRef.current) fileRef.current.value = "";
    });
  }

  function onRemove() {
    setError(null);
    setPreviewUrl(null);
    startTransition(async () => {
      const result = await removeAvatar();
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar src={displayUrl} name={name} size={72} />
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Button type="button" size="sm" onClick={pickFile} disabled={pending}>
            {pending ? "업로드 중…" : currentImage ? "사진 바꾸기" : "사진 올리기"}
          </Button>
          {currentImage ? (
            <Button type="button" size="sm" variant="outline" onClick={onRemove} disabled={pending}>
              제거
            </Button>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">jpg / png / webp / gif · 5MB 이하</p>
        {error ? (
          <p className="text-xs text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={onFileChosen}
        />
      </div>
    </div>
  );
}
