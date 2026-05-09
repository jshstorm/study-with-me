import Link from "next/link";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { FollowButton } from "@/components/follow-button";
import { PlanCard } from "@/components/plan/plan-card";
import { ProfileStats } from "@/components/profile-stats";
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

  if (!profile) notFound();

  const session = await auth();
  const isMe = session?.user?.id === profile.id;
  const viewerId = session?.user?.id;

  // Is the viewer already following this profile?
  const isFollowing =
    viewerId && !isMe
      ? Boolean(
          await db.follow.findUnique({
            where: {
              followerId_followingId: { followerId: viewerId, followingId: profile.id },
            },
            select: { followerId: true },
          }),
        )
      : false;

  // Owners see their private plans too; visitors only see PUBLIC.
  const plans = await db.plan.findMany({
    where: {
      userId: profile.id,
      ...(isMe ? {} : { visibility: "PUBLIC" as const }),
    },
    orderBy: { date: "desc" },
    take: 20,
    select: {
      id: true,
      title: true,
      date: true,
      visibility: true,
      sourcePlanId: true,
      items: { select: { status: true } },
      _count: { select: { clones: true } },
    },
  });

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
            <p className="text-sm italic text-muted-foreground">아직 소개가 없어요.</p>
          )}
          <dl className="mt-2 flex gap-4 text-sm text-muted-foreground">
            <div className="flex gap-1">
              <dt>plan</dt>
              <dd className="font-medium text-foreground">{profile._count.plans}</dd>
            </div>
            <Link
              href={`/u/${profile.handle}/followers`}
              className="flex gap-1 hover:text-foreground"
            >
              <dt>팔로워</dt>
              <dd className="font-medium text-foreground">{profile._count.followedBy}</dd>
            </Link>
            <Link
              href={`/u/${profile.handle}/following`}
              className="flex gap-1 hover:text-foreground"
            >
              <dt>팔로잉</dt>
              <dd className="font-medium text-foreground">{profile._count.following}</dd>
            </Link>
          </dl>
        </div>
        <div className="flex flex-col items-end gap-2">
          {isMe ? (
            <>
              <Button render={<Link href="/plan/new" />} size="sm">
                오늘의 plan
              </Button>
              <Button render={<Link href="/settings/profile" />} size="sm" variant="outline">
                프로필 편집
              </Button>
            </>
          ) : viewerId ? (
            <FollowButton targetUserId={profile.id} initiallyFollowing={isFollowing} />
          ) : (
            <Button render={<Link href={`/login?callbackUrl=/u/${profile.handle}`} />} size="sm">
              로그인하고 팔로우
            </Button>
          )}
        </div>
      </header>

      <ProfileStats userId={profile.id} includePrivate={isMe} />

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-medium text-muted-foreground">
            {isMe ? "내 plan" : "공개된 plan"}
          </h2>
          <span className="text-xs text-muted-foreground">최근 {plans.length}개</span>
        </div>
        {plans.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            {isMe ? (
              <>
                아직 만든 plan이 없어요.{" "}
                <Link href="/plan/new" className="font-medium text-primary underline">
                  첫 plan 만들기
                </Link>
              </>
            ) : (
              "아직 공개된 plan이 없어요."
            )}
          </div>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {plans.map((plan) => (
              <li key={plan.id}>
                <PlanCard plan={plan} showVisibility={isMe} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
