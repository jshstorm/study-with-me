"use client";

import { useState, useTransition } from "react";

import { followUser, unfollowUser } from "@/app/follow/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FollowButton({
  targetUserId,
  initiallyFollowing,
  size = "sm",
}: {
  targetUserId: string;
  initiallyFollowing: boolean;
  size?: "sm" | "default" | "lg";
}) {
  const [following, setFollowing] = useState(initiallyFollowing);
  const [pending, startTransition] = useTransition();
  const [hovering, setHovering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    // Optimistic flip — server action will revalidate.
    const next = !following;
    setFollowing(next);
    startTransition(async () => {
      const result = next ? await followUser(targetUserId) : await unfollowUser(targetUserId);
      if (!result.ok) {
        setFollowing(!next); // revert
        setError(result.error);
      }
    });
  }

  const label = following ? (hovering ? "언팔로우" : "팔로잉") : "팔로우";

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        size={size}
        variant={following ? (hovering ? "destructive" : "outline") : "default"}
        onClick={handleClick}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        disabled={pending}
        className={cn("min-w-20", pending && "opacity-70")}
      >
        {label}
      </Button>
      {error ? (
        <p className="max-w-[14rem] text-right text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
