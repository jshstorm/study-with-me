"use client";

import { ImagePlus, X } from "lucide-react";
import { useRef, useState, useTransition } from "react";

import { addItemPhoto, deleteItemPhoto } from "@/app/plan/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ItemPhotoView = {
  id: string;
  url: string;
  caption: string | null;
};

const MAX_PER_ITEM = 6;

export function ItemPhotoGallery({
  itemId,
  photos,
  canEdit,
}: {
  itemId: string;
  photos: ItemPhotoView[];
  canEdit: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const atCapacity = photos.length >= MAX_PER_ITEM;

  function pickFile() {
    fileRef.current?.click();
  }

  function onFileChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    const formData = new FormData();
    formData.set("photo", file);

    startTransition(async () => {
      const result = await addItemPhoto(itemId, formData);
      if (!result.ok) setError(result.error);
      if (fileRef.current) fileRef.current.value = "";
    });
  }

  function onDelete(photoId: string) {
    setError(null);
    startTransition(async () => {
      const result = await deleteItemPhoto(photoId);
      if (!result.ok) setError(result.error);
    });
  }

  if (!canEdit && photos.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {photos.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {photos.map((photo) => (
            <li key={photo.id} className="group relative">
              <a
                href={photo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block size-20 overflow-hidden rounded-md border border-border bg-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={photo.caption ?? ""}
                  className="size-full object-cover"
                  loading="lazy"
                />
              </a>
              {photo.caption ? (
                <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-1.5 py-0.5 text-[10px] text-white">
                  {photo.caption}
                </span>
              ) : null}
              {canEdit ? (
                <button
                  type="button"
                  onClick={() => onDelete(photo.id)}
                  disabled={pending}
                  aria-label="사진 삭제"
                  className={cn(
                    "absolute -right-1.5 -top-1.5 inline-flex size-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-opacity",
                    "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
                  )}
                >
                  <X className="size-3" />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {canEdit ? (
        <>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={pickFile}
            disabled={pending || atCapacity}
            className="self-start"
          >
            <ImagePlus />
            {atCapacity ? "사진 가득 참" : pending ? "올리는 중…" : "사진 추가"}
          </Button>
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
        </>
      ) : null}
    </div>
  );
}
