import Link from "next/link";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { UserRow } from "@/components/user-row";
import { db } from "@/lib/db";

export default async function FollowersPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const handleLower = handle.toLowerCase();

  const profile = await db.user.findUnique({
    where: { handle: handleLower },
    select: { id: true, handle: true, nickname: true },
  });
  if (!profile) notFound();

  const session = await auth();
  const viewerId = session?.user?.id ?? null;

  const follows = await db.follow.findMany({
    where: { followingId: profile.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      follower: {
        select: { id: true, handle: true, nickname: true, bio: true, image: true },
      },
    },
  });
  const users = follows.map((f) => f.follower);

  // For each shown user, is the viewer already following them?
  const viewerFollowing = viewerId
    ? new Set(
        (
          await db.follow.findMany({
            where: {
              followerId: viewerId,
              followingId: { in: users.map((u) => u.id) },
            },
            select: { followingId: true },
          })
        ).map((f) => f.followingId),
      )
    : new Set<string>();

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <Link
          href={`/u/${profile.handle}`}
          className="text-xs text-muted-foreground hover:underline"
        >
          ← @{profile.handle}
        </Link>
        <h1 className="text-xl font-semibold">팔로워</h1>
      </header>

      {users.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          아직 팔로워가 없어요.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              viewerId={viewerId}
              isFollowing={viewerFollowing.has(user.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
