import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";

export default async function ProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const handleLower = handle.toLowerCase();

  const profile = await db.user.findUnique({
    where: { handle: handleLower },
    select: {
      id: true,
      handle: true,
      nickname: true,
      bio: true,
      image: true,
      createdAt: true,
      _count: { select: { followedBy: true, following: true, plans: true } },
    },
  });

  if (!profile) {
    notFound();
  }

  const session = await auth();
  const isMe = session?.user?.id === profile.id;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-start gap-4">
        <Avatar src={profile.image} name={profile.nickname ?? profile.handle} size={72} />
        <div className="flex flex-1 flex-col gap-1">
          <div className="flex items-baseline gap-2">
            <h1 className="text-xl font-semibold">{profile.nickname ?? profile.handle}</h1>
            <span className="text-sm text-muted-foreground">@{profile.handle}</span>
          </div>
          {profile.bio ? (
            <p className="text-sm text-foreground/90">{profile.bio}</p>
          ) : (
            <p className="text-sm text-muted-foreground italic">아직 소개가 없어요.</p>
          )}
          <dl className="mt-2 flex gap-4 text-sm text-muted-foreground">
            <div className="flex gap-1">
              <dt>plan</dt>
              <dd className="font-medium text-foreground">{profile._count.plans}</dd>
            </div>
            <div className="flex gap-1">
              <dt>팔로워</dt>
              <dd className="font-medium text-foreground">{profile._count.followedBy}</dd>
            </div>
            <div className="flex gap-1">
              <dt>팔로잉</dt>
              <dd className="font-medium text-foreground">{profile._count.following}</dd>
            </div>
          </dl>
        </div>
        <div className="flex gap-2">
          {isMe ? (
            <Button variant="outline" size="sm" disabled>
              프로필 편집 (Phase 1.5)
            </Button>
          ) : (
            <Button size="sm" disabled>
              팔로우 (Phase 4)
            </Button>
          )}
        </div>
      </header>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-muted-foreground">최근 plan</h2>
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          아직 공개된 plan이 없어요. (Phase 2~3에서 채워집니다.)
        </div>
      </section>
    </div>
  );
}
