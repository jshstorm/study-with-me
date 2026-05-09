import Link from "next/link";

import { FollowButton } from "@/components/follow-button";
import { Avatar } from "@/components/ui/avatar";

export type UserRowUser = {
  id: string;
  handle: string | null;
  nickname: string | null;
  bio: string | null;
  image: string | null;
};

export function UserRow({
  user,
  viewerId,
  isFollowing,
}: {
  user: UserRowUser;
  viewerId: string | null;
  isFollowing: boolean;
}) {
  const isMe = viewerId === user.id;
  const href = user.handle ? `/u/${user.handle}` : "#";

  return (
    <li className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
      <Link href={href} className="shrink-0">
        <Avatar src={user.image} name={user.nickname ?? user.handle} size={40} />
      </Link>
      <div className="flex flex-1 flex-col">
        <Link href={href} className="flex items-baseline gap-2 hover:underline">
          <span className="text-sm font-medium">{user.nickname ?? user.handle}</span>
          <span className="text-xs text-muted-foreground">@{user.handle ?? "unknown"}</span>
        </Link>
        {user.bio ? (
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{user.bio}</p>
        ) : null}
      </div>
      {isMe || !viewerId ? null : (
        <FollowButton targetUserId={user.id} initiallyFollowing={isFollowing} size="sm" />
      )}
    </li>
  );
}
